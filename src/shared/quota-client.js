/*
 * Gemini Quotas — /usage Quota Client & Dual-Layer Parser
 * Fetches quota via Gemini's ~1 KB GEMINI_WEB_GRAPHQL executeQuery endpoint
 * with automatic fallback to /usage?pli=1 hydration/SSR parsing.
 */
(function (root) {
  'use strict';

  var MIN_FETCH_INTERVAL_MS = 15000;
  var DEFAULT_STALE_MS = 60000;
  var GRAPHQL_PATH = '/_/BardChatUi/graphql/schemas/GEMINI_WEB_GRAPHQL/executeQuery';
  var USAGE_QUERY_SIGNATURE = '2/5lDNmBrHIZkSoin7wYb4bP/STTnKMgWgTsrorauoKeg=';
  var USAGE_QUERY_VARIABLES = {
    includeUsageLimits: true,
    g1Request: {
      entrypoints: [
        'GEMINI_USAGE_SETTINGS_UPGRADE_BANNER',
        'GEMINI_USAGE_SETTINGS_AI_CREDITS_UPSELL_CARD',
        'GEMINI_USAGE_SETTINGS_UPGRADE_AND_CREDITS_BANNER'
      ]
    },
    workspaceRequest: {
      recommendationsForSurfaceRequests: [
        {
          recommendationSurface: {
            rpOnramp: 'GEMINI_CHAT_USAGE_LIMITS_UPSELL',
            version: '1'
          },
          maxRecommendationCount: 1
        }
      ]
    }
  };

  var inFlightBySlot = new Map();
  var lastAttemptBySlot = new Map();

  var MONTHS = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11
  };

  var TIER_MAP = {
    TIER_NEON: 'Ultra',
    TIER_2: 'Pro',
    TIER_1: 'Plus',
    TIER_FREE: 'Free'
  };

  function parseSlotFromPath(pathname) {
    var match = String(pathname || '').match(/^\/u\/(\d+)(?:\/|$)/);
    if (match) {
      return { slotKey: 'u' + match[1], pathPrefix: '/u/' + match[1] };
    }
    return { slotKey: 'u0', pathPrefix: '' };
  }

  function buildGraphQlUrl(slotInfo) {
    var prefix = slotInfo && slotInfo.pathPrefix ? slotInfo.pathPrefix : '';
    var params = new URLSearchParams({
      query_signature: USAGE_QUERY_SIGNATURE,
      variables: JSON.stringify(USAGE_QUERY_VARIABLES)
    });
    return 'https://gemini.google.com' + prefix + GRAPHQL_PATH + '?' + params.toString();
  }

  function parseTimeParts(hourStr, minStr, ampm) {
    var hour = parseInt(hourStr, 10);
    var min = parseInt(minStr, 10);
    if (!Number.isFinite(hour) || !Number.isFinite(min)) return null;
    if (ampm) {
      var upper = ampm.toUpperCase();
      if (upper === 'PM' && hour < 12) hour += 12;
      if (upper === 'AM' && hour === 12) hour = 0;
    }
    if (hour < 0 || hour > 23 || min < 0 || min > 59) return null;
    return { hour: hour, min: min };
  }

  function parseResetTextToEpochMs(text, nowMs) {
    var raw = String(text || '').trim();
    if (!raw) return null;
    var now = Number.isFinite(nowMs) ? nowMs : Date.now();
    var ref = new Date(now);

    // Case B: "Resets Dec 16 at 6:06 AM" or "Resets December 16, 6:06 AM"
    var dateMatch = raw.match(/([A-Za-z]+)\s+(\d{1,2})(?:\s*(?:at|,)\s*|\s+)(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (dateMatch) {
      var monthIdx = MONTHS[dateMatch[1].toLowerCase()];
      var day = parseInt(dateMatch[2], 10);
      var t = parseTimeParts(dateMatch[3], dateMatch[4], dateMatch[5]);
      if (monthIdx !== undefined && Number.isFinite(day) && t) {
        var d = new Date(ref.getFullYear(), monthIdx, day, t.hour, t.min, 0, 0);
        if (d.getTime() < now - 86400000) {
          d.setFullYear(d.getFullYear() + 1);
        }
        return d.getTime();
      }
    }

    // Case A: "Resets at 7:06 PM" or "Resets at 19:06"
    var timeMatch = raw.match(/(?:at\s+)?(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (timeMatch) {
      var tp = parseTimeParts(timeMatch[1], timeMatch[2], timeMatch[3]);
      if (tp) {
        var td = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), tp.hour, tp.min, 0, 0);
        if (td.getTime() <= now) {
          td.setDate(td.getDate() + 1);
        }
        return td.getTime();
      }
    }

    return null;
  }

  function extractEnclosingObject(text, indexInside) {
    var start = text.lastIndexOf('{', indexInside);
    if (start === -1) return null;
    var depth = 0;
    var inStr = false;
    var escaped = false;
    for (var i = start; i < text.length && i - start < 4000; i++) {
      var ch = text[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          return text.slice(start, i + 1);
        }
      }
    }
    return null;
  }

  function unescapeHydrationText(rawHtml) {
    var text = rawHtml;
    if (text.indexOf('\\u0022') !== -1) text = text.replace(/\\u0022/g, '"');
    if (text.indexOf('\\x22') !== -1) text = text.replace(/\\x22/g, '"');
    if (text.indexOf('\\"') !== -1) text = text.replace(/\\"/g, '"');
    return text;
  }

  function parsePoolsFromHydration(rawHtml) {
    if (!rawHtml || (rawHtml.indexOf('GXU_FIVE_HOURLY') === -1 && rawHtml.indexOf('GXU_WEEKLY') === -1)) {
      return null;
    }

    var text = unescapeHydrationText(rawHtml);
    var pools = {};
    var poolRegex = /"poolType"\s*:\s*"(GXU_FIVE_HOURLY|GXU_WEEKLY|OVERAGE_CREDITS)"/g;
    var match;

    while ((match = poolRegex.exec(text)) !== null) {
      var poolType = match[1];
      var block = extractEnclosingObject(text, match.index);
      if (!block) continue;

      var pctMatch = block.match(/"percentageUsed"\s*:\s*([0-9.eE+-]+|null)/);
      var remMatch = block.match(/"remainingCredits"\s*:\s*"?(\d+)"?/);
      var resetMatch = block.match(/"windowRefreshesAt"\s*:\s*"([^"]+)"/);

      var pctRaw = pctMatch && pctMatch[1] !== 'null' ? Number(pctMatch[1]) : null;
      var percentUsed = Number.isFinite(pctRaw)
        ? Math.round(Math.min(1, Math.max(0, pctRaw)) * 100)
        : null;
      var resetsAtMs = resetMatch ? Date.parse(resetMatch[1]) : NaN;

      pools[poolType] = {
        percentUsed: percentUsed,
        resetsAtMs: Number.isFinite(resetsAtMs) ? resetsAtMs : null,
        remainingCredits: remMatch ? parseInt(remMatch[1], 10) : null
      };
    }

    if (!pools.GXU_FIVE_HOURLY || !pools.GXU_WEEKLY) return null;

    var tierMatch = text.match(/"subscriptionTier"\s*:\s*"([^"]+)"/);
    var tierRaw = tierMatch ? tierMatch[1] : null;

    return {
      fiveHour: {
        percentUsed: pools.GXU_FIVE_HOURLY.percentUsed !== null ? pools.GXU_FIVE_HOURLY.percentUsed : 0,
        resetsAtMs: pools.GXU_FIVE_HOURLY.resetsAtMs,
        resetText: null
      },
      weekly: {
        percentUsed: pools.GXU_WEEKLY.percentUsed !== null ? pools.GXU_WEEKLY.percentUsed : 0,
        resetsAtMs: pools.GXU_WEEKLY.resetsAtMs,
        resetText: null
      },
      overageCredits: pools.OVERAGE_CREDITS ? pools.OVERAGE_CREDITS.remainingCredits : null,
      tier: tierRaw ? (TIER_MAP[tierRaw] || tierRaw) : null
    };
  }

  function parseGraphQlResponse(rawText, nowMs) {
    if (!rawText) return null;
    var now = Number.isFinite(nowMs) ? nowMs : Date.now();
    var cleaned = String(rawText).replace(/^\)\]\}'\s*/, '').trim();

    try {
      var parsed = JSON.parse(cleaned);
      var rootObj = Array.isArray(parsed) ? parsed[0] : parsed;
      var info = rootObj &&
        rootObj.data &&
        rootObj.data.viewer &&
        rootObj.data.viewer.if_can_see_usage_limits &&
        rootObj.data.viewer.if_can_see_usage_limits.rpcs &&
        rootObj.data.viewer.if_can_see_usage_limits.rpcs.getUsageInfo;

      if (info && Array.isArray(info.pools)) {
        var byType = {};
        info.pools.forEach(function (pool) {
          if (pool && pool.poolType) byType[pool.poolType] = pool;
        });

        var fivePool = byType.GXU_FIVE_HOURLY;
        var weekPool = byType.GXU_WEEKLY;
        if (fivePool && weekPool) {
          var overPool = byType.OVERAGE_CREDITS;
          var fiveReset = fivePool.gxu && fivePool.gxu.windowRefreshesAt
            ? Date.parse(fivePool.gxu.windowRefreshesAt)
            : NaN;
          var weekReset = weekPool.gxu && weekPool.gxu.windowRefreshesAt
            ? Date.parse(weekPool.gxu.windowRefreshesAt)
            : NaN;

          return {
            fiveHour: {
              percentUsed: typeof fivePool.percentageUsed === 'number'
                ? Math.round(Math.min(1, Math.max(0, fivePool.percentageUsed)) * 100)
                : 0,
              resetsAtMs: Number.isFinite(fiveReset) ? fiveReset : null,
              resetText: null
            },
            weekly: {
              percentUsed: typeof weekPool.percentageUsed === 'number'
                ? Math.round(Math.min(1, Math.max(0, weekPool.percentageUsed)) * 100)
                : 0,
              resetsAtMs: Number.isFinite(weekReset) ? weekReset : null,
              resetText: null
            },
            overageCredits: overPool && overPool.remainingCredits !== undefined && overPool.remainingCredits !== null
              ? parseInt(overPool.remainingCredits, 10)
              : null,
            tier: info.subscriptionTier ? (TIER_MAP[info.subscriptionTier] || info.subscriptionTier) : null,
            fetchedAt: now
          };
        }
      }
    } catch (_) {
      // Fall through to hydration scanner
    }

    var hydrated = parsePoolsFromHydration(cleaned);
    if (!hydrated) return null;
    hydrated.fetchedAt = now;
    return hydrated;
  }

  function extractSsrCard(fragmentHtml, nowMs) {
    if (!fragmentHtml) return null;
    var pctMatch = fragmentHtml.match(/(\d+(?:\.\d+)?)\s*%\s*used/i)
      || fragmentHtml.match(/--x-width:\s*(\d+(?:\.\d+)?)%/i);
    if (!pctMatch) return null;

    var percentUsed = Math.round(Math.min(100, Math.max(0, parseFloat(pctMatch[1]))));
    var resetMatch = fragmentHtml.match(/Resets[^<]*/i);
    var resetText = resetMatch ? resetMatch[0].trim() : null;
    var resetsAtMs = resetText ? parseResetTextToEpochMs(resetText, nowMs) : null;

    return {
      percentUsed: percentUsed,
      resetsAtMs: resetsAtMs,
      resetText: resetText
    };
  }

  function parseSsrDomFallback(rawHtml, nowMs) {
    if (!rawHtml) return null;

    if (typeof DOMParser !== 'undefined') {
      try {
        var doc = new DOMParser().parseFromString(rawHtml, 'text/html');
        var curEl = doc.querySelector('[data-testid="current-usage"]');
        var weekEl = doc.querySelector('[data-testid="weekly-usage"]');
        if (curEl && weekEl) {
          var fiveHour = extractSsrCard(curEl.outerHTML, nowMs);
          var weekly = extractSsrCard(weekEl.outerHTML, nowMs);
          if (fiveHour && weekly) {
            return { fiveHour: fiveHour, weekly: weekly, overageCredits: null, tier: null };
          }
        }
      } catch (_) {
        // Fall through to regex extraction
      }
    }

    var curIdx = rawHtml.indexOf('data-testid="current-usage"');
    var weekIdx = rawHtml.indexOf('data-testid="weekly-usage"');
    if (curIdx === -1 || weekIdx === -1) return null;

    var curEnd = weekIdx > curIdx ? weekIdx : curIdx + 2500;
    var fiveHourCard = extractSsrCard(rawHtml.slice(curIdx, curEnd), nowMs);
    var weeklyCard = extractSsrCard(rawHtml.slice(weekIdx, weekIdx + 2500), nowMs);
    if (!fiveHourCard || !weeklyCard) return null;

    return {
      fiveHour: fiveHourCard,
      weekly: weeklyCard,
      overageCredits: null,
      tier: null
    };
  }

  function parseUsageHtml(rawHtml, nowMs) {
    var now = Number.isFinite(nowMs) ? nowMs : Date.now();
    var parsed = parsePoolsFromHydration(rawHtml) || parseSsrDomFallback(rawHtml, now);
    if (!parsed) return null;

    return {
      fiveHour: parsed.fiveHour,
      weekly: parsed.weekly,
      overageCredits: parsed.overageCredits,
      tier: parsed.tier,
      fetchedAt: now
    };
  }

  function isQuotaStale(snapshot, maxAgeMs, nowMs) {
    if (!snapshot || !snapshot.fiveHour || !snapshot.weekly) return true;
    var now = Number.isFinite(nowMs) ? nowMs : Date.now();
    var ttl = Number.isFinite(maxAgeMs) ? maxAgeMs : DEFAULT_STALE_MS;
    if (!Number.isFinite(snapshot.fetchedAt) || now - snapshot.fetchedAt > ttl) return true;
    if (Number.isFinite(snapshot.fiveHour.resetsAtMs) && now >= snapshot.fiveHour.resetsAtMs) return true;
    if (Number.isFinite(snapshot.weekly.resetsAtMs) && now >= snapshot.weekly.resetsAtMs) return true;
    return false;
  }

  async function fetchGraphQlQuota(slotInfo) {
    var res = await fetch(buildGraphQlUrl(slotInfo), {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return null;
    var txt = await res.text();
    return parseGraphQlResponse(txt, Date.now());
  }

  async function fetchUsagePageQuota(slotInfo) {
    var url = 'https://gemini.google.com' + (slotInfo.pathPrefix || '') + '/usage?pli=1';
    var res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store'
    });
    if (!res.ok) return null;
    var html = await res.text();
    return parseUsageHtml(html, Date.now());
  }

  async function fetchQuotaForSlot(slotInfo, options) {
    var info = slotInfo && slotInfo.slotKey ? slotInfo : { slotKey: 'u0', pathPrefix: '' };
    var force = Boolean(options && options.force);
    var now = Date.now();

    if (inFlightBySlot.has(info.slotKey)) {
      return inFlightBySlot.get(info.slotKey);
    }
    var lastAttempt = lastAttemptBySlot.get(info.slotKey) || 0;
    if (!force && now - lastAttempt < MIN_FETCH_INTERVAL_MS) {
      return null;
    }

    lastAttemptBySlot.set(info.slotKey, now);

    var promise = (async function () {
      var snapshot = null;
      try {
        snapshot = await fetchGraphQlQuota(info);
      } catch (_) {
        snapshot = null;
      }
      if (!snapshot) {
        try {
          snapshot = await fetchUsagePageQuota(info);
        } catch (_) {
          snapshot = null;
        }
      }
      if (snapshot && root.GQConfig && root.GQConfig.saveQuotaSnapshot) {
        await root.GQConfig.saveQuotaSnapshot(info.slotKey, snapshot);
      }
      return snapshot;
    })().finally(function () {
      inFlightBySlot.delete(info.slotKey);
    });

    inFlightBySlot.set(info.slotKey, promise);
    return promise;
  }

  root.GQClient = {
    DEFAULT_STALE_MS: DEFAULT_STALE_MS,
    GRAPHQL_PATH: GRAPHQL_PATH,
    USAGE_QUERY_SIGNATURE: USAGE_QUERY_SIGNATURE,
    parseSlotFromPath: parseSlotFromPath,
    buildGraphQlUrl: buildGraphQlUrl,
    parseResetTextToEpochMs: parseResetTextToEpochMs,
    parseGraphQlResponse: parseGraphQlResponse,
    parseUsageHtml: parseUsageHtml,
    isQuotaStale: isQuotaStale,
    fetchQuotaForSlot: fetchQuotaForSlot
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
