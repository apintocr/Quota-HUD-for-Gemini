/*
 * Gemini Quotas — Shared Configuration, Storage Helpers & Arc Geometry
 * Pure, human-readable Vanilla JS with zero external dependencies.
 */
(function (root) {
  'use strict';

  var SETTINGS_KEY = 'gq_settings';
  var SYNC_PREF_KEY = 'gq_use_sync';
  var ACCOUNTS_KEY = 'gq_accounts';
  var LAST_ACTIVE_SLOT_KEY = 'gq_last_active_slot';
  var QUOTA_CACHE_KEY = 'gq_quotas';

  var ARC_RADIUS = 29;
  var HALF_ARC_LEN = (Math.PI / 2) * ARC_RADIUS; // ~45.5531
  var TOTAL_ARC_LEN = Math.PI * ARC_RADIUS;      // ~91.1062
  var TUCK_RADIUS = 12;
  var TUCK_ANGLE = Math.PI / 3;                  // 60 deg inward tuck
  var TUCK_ARC_LEN = TUCK_RADIUS * TUCK_ANGLE;   // ~12.5664

  var DEFAULT_SETTINGS = Object.freeze({
    showBars: true,
    showOutsideLabels: true,
    showResetOnUi: false,
    showAccountBadge: false,
    labelSize: '10px',          // '10px' | '12px' | '14px'
    appearance: 'auto',         // 'auto' | 'light' | 'dark'
    colorTheme: 'classic',      // 'classic' | 'emerald-violet' | 'cyan-rose' | 'monochrome'
    highContrast: false,
    accountSelection: 'auto',   // 'auto' or slotKey ('u0', 'u1', ...)
    displayMode: 'remaining',   // 'remaining' | 'used'
    syncSettings: true
  });

  function hasChromeStorage() {
    try {
      return typeof chrome !== 'undefined'
        && Boolean(chrome.runtime && chrome.runtime.id)
        && Boolean(chrome.storage && chrome.storage.local);
    } catch (_) {
      return false;
    }
  }

  function storageGet(area, keys) {
    if (!area || !hasChromeStorage()) {
      return Promise.resolve({});
    }
    return new Promise(function (resolve) {
      try {
        area.get(keys, function (result) {
          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) {
            resolve({});
            return;
          }
          resolve(result || {});
        });
      } catch (_) {
        resolve({});
      }
    });
  }

  function storageSet(area, items) {
    if (!area || !hasChromeStorage()) {
      return Promise.resolve();
    }
    return new Promise(function (resolve) {
      try {
        area.set(items, function () {
          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) {
            // Consume lastError to prevent unchecked runtime.lastError warnings.
          }
          resolve();
        });
      } catch (_) {
        resolve();
      }
    });
  }

  function sanitizeSettings(raw) {
    var merged = Object.assign({}, DEFAULT_SETTINGS, raw || {});
    if (['10px', '12px', '14px'].indexOf(merged.labelSize) === -1) merged.labelSize = '10px';
    if (['auto', 'light', 'dark'].indexOf(merged.appearance) === -1) merged.appearance = 'auto';
    if (['classic', 'emerald-violet', 'cyan-rose', 'monochrome'].indexOf(merged.colorTheme) === -1) {
      merged.colorTheme = 'classic';
    }
    if (['remaining', 'used'].indexOf(merged.displayMode) === -1) merged.displayMode = 'remaining';
    merged.showBars = Boolean(merged.showBars);
    merged.showOutsideLabels = Boolean(merged.showOutsideLabels);
    merged.showResetOnUi = Boolean(merged.showResetOnUi);
    merged.showAccountBadge = Boolean(merged.showAccountBadge);
    merged.highContrast = Boolean(merged.highContrast);
    merged.syncSettings = Boolean(merged.syncSettings);
    merged.accountSelection = typeof merged.accountSelection === 'string' && merged.accountSelection
      ? merged.accountSelection
      : 'auto';
    return merged;
  }

  async function loadSettings() {
    if (!hasChromeStorage()) return sanitizeSettings({});
    var localRes = await storageGet(chrome.storage.local, [SYNC_PREF_KEY, SETTINGS_KEY]);
    var useSync = localRes[SYNC_PREF_KEY];
    if (useSync === undefined) useSync = true;

    if (useSync && chrome.storage.sync) {
      var syncRes = await storageGet(chrome.storage.sync, [SETTINGS_KEY]);
      if (syncRes[SETTINGS_KEY]) {
        return sanitizeSettings(Object.assign({}, syncRes[SETTINGS_KEY], { syncSettings: true }));
      }
    }
    if (localRes[SETTINGS_KEY]) {
      return sanitizeSettings(Object.assign({}, localRes[SETTINGS_KEY], { syncSettings: Boolean(useSync) }));
    }
    return sanitizeSettings({ syncSettings: Boolean(useSync) });
  }

  async function saveSettings(partial) {
    var current = await loadSettings();
    var next = sanitizeSettings(Object.assign({}, current, partial || {}));
    if (!hasChromeStorage()) return next;

    var useSync = next.syncSettings && Boolean(chrome.storage.sync);
    await storageSet(chrome.storage.local, {
      [SYNC_PREF_KEY]: useSync,
      [SETTINGS_KEY]: next
    });
    if (useSync) {
      await storageSet(chrome.storage.sync, { [SETTINGS_KEY]: next });
    }
    return next;
  }

  async function loadLocalState() {
    if (!hasChromeStorage()) {
      return { accounts: {}, quotas: {}, lastActiveSlot: 'u0' };
    }
    var res = await storageGet(chrome.storage.local, [ACCOUNTS_KEY, QUOTA_CACHE_KEY, LAST_ACTIVE_SLOT_KEY]);
    return {
      accounts: res[ACCOUNTS_KEY] || {},
      quotas: res[QUOTA_CACHE_KEY] || {},
      lastActiveSlot: res[LAST_ACTIVE_SLOT_KEY] || 'u0'
    };
  }

  async function saveAccountInfo(account) {
    if (!hasChromeStorage() || !account || !account.slotKey) return;
    var state = await loadLocalState();
    var existing = state.accounts[account.slotKey] || {};
    state.accounts[account.slotKey] = Object.assign({}, existing, account, {
      lastSeenAt: Date.now()
    });
    await storageSet(chrome.storage.local, {
      [ACCOUNTS_KEY]: state.accounts,
      [LAST_ACTIVE_SLOT_KEY]: account.slotKey
    });
  }

  async function saveQuotaSnapshot(slotKey, snapshot) {
    if (!hasChromeStorage() || !slotKey || !snapshot) return;
    var state = await loadLocalState();
    state.quotas[slotKey] = snapshot;
    var updates = { [QUOTA_CACHE_KEY]: state.quotas };

    // Keep discovered account tier in sync if available
    if (snapshot.tier && state.accounts[slotKey]) {
      state.accounts[slotKey] = Object.assign({}, state.accounts[slotKey], { tier: snapshot.tier });
      updates[ACCOUNTS_KEY] = state.accounts;
    }
    await storageSet(chrome.storage.local, updates);
  }

  function clampPercent(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function formatDisplayPercent(percentUsed, displayMode) {
    var used = clampPercent(percentUsed);
    return displayMode === 'used' ? used : clampPercent(100 - used);
  }

  function formatCountdown(resetsAtMs, fallbackText, nowMs) {
    var now = Number.isFinite(nowMs) ? nowMs : Date.now();
    if (Number.isFinite(resetsAtMs)) {
      var diffMs = resetsAtMs - now;
      if (diffMs <= 0) return 'Resetting soon';
      var totalMin = Math.ceil(diffMs / 60000);
      if (totalMin >= 1440) {
        var days = Math.floor(totalMin / 1440);
        var hours = Math.floor((totalMin % 1440) / 60);
        return days + 'd ' + hours + 'h';
      }
      if (totalMin >= 60) {
        var h = Math.floor(totalMin / 60);
        var m = totalMin % 60;
        return h + 'h ' + m + 'm';
      }
      return totalMin + 'm';
    }
    if (typeof fallbackText === 'string' && fallbackText.trim()) {
      return fallbackText.trim().replace(/^Resets\s+(in\s+|at\s+)?/i, '');
    }
    return '--';
  }

  /**
   * Builds a constant-length (91.11px) SVG path that traces a 32px-radius semicircle ("C")
   * at single-line height (64px) and smoothly unrolls into a bottom-anchored rounded "L"
   * (or mirrored right bracket) as the prompt pill grows taller.
   */
  function buildArcPath(height, side) {
    var H = Math.max(64, Math.round(Number(height) || 64));
    var R = ARC_RADIUS;
    var straightAvailable = H - 64;
    var yBotStart = H - 3;
    var yBotEnd = H - 32;
    var useTopTuck = straightAvailable >= (HALF_ARC_LEN - TUCK_ARC_LEN);

    var d;
    if (useTopTuck) {
      var stem = HALF_ARC_LEN - TUCK_ARC_LEN;
      var yTuckStart = yBotEnd - stem;
      var tuckDx = TUCK_RADIUS * (1 - Math.cos(TUCK_ANGLE));
      var tuckDy = TUCK_RADIUS * Math.sin(TUCK_ANGLE);

      if (side === 'right') {
        d = 'M 3 ' + yBotStart + ' A ' + R + ' ' + R + ' 0 0 0 32 ' + yBotEnd
          + ' L 32 ' + yTuckStart.toFixed(2)
          + ' A ' + TUCK_RADIUS + ' ' + TUCK_RADIUS + ' 0 0 0 '
          + (32 - tuckDx).toFixed(2) + ' ' + (yTuckStart - tuckDy).toFixed(2);
      } else {
        d = 'M 33 ' + yBotStart + ' A ' + R + ' ' + R + ' 0 0 1 4 ' + yBotEnd
          + ' L 4 ' + yTuckStart.toFixed(2)
          + ' A ' + TUCK_RADIUS + ' ' + TUCK_RADIUS + ' 0 0 1 '
          + (4 + tuckDx).toFixed(2) + ' ' + (yTuckStart - tuckDy).toFixed(2);
      }
    } else {
      var verticalStem = straightAvailable;
      var topArcLen = Math.max(0, HALF_ARC_LEN - verticalStem);
      var theta = topArcLen / R;
      var yStemEnd = yBotEnd - verticalStem;

      if (side === 'right') {
        d = 'M 3 ' + yBotStart + ' A ' + R + ' ' + R + ' 0 0 0 32 ' + yBotEnd;
        if (verticalStem > 0.01) {
          d += ' L 32 ' + yStemEnd.toFixed(2);
        }
        if (theta > 0.001) {
          var rxEnd = 3 + R * Math.cos(theta);
          var ryEnd = 32 - R * Math.sin(theta);
          d += ' A ' + R + ' ' + R + ' 0 0 0 ' + rxEnd.toFixed(2) + ' ' + ryEnd.toFixed(2);
        }
      } else {
        d = 'M 33 ' + yBotStart + ' A ' + R + ' ' + R + ' 0 0 1 4 ' + yBotEnd;
        if (verticalStem > 0.01) {
          d += ' L 4 ' + yStemEnd.toFixed(2);
        }
        if (theta > 0.001) {
          var lxEnd = 33 - R * Math.cos(theta);
          var lyEnd = 32 - R * Math.sin(theta);
          d += ' A ' + R + ' ' + R + ' 0 0 1 ' + lxEnd.toFixed(2) + ' ' + lyEnd.toFixed(2);
        }
      }
    }

    return {
      d: d,
      viewBoxHeight: H,
      arcLength: Number(TOTAL_ARC_LEN.toFixed(2))
    };
  }

  root.GQConfig = {
    SETTINGS_KEY: SETTINGS_KEY,
    SYNC_PREF_KEY: SYNC_PREF_KEY,
    ACCOUNTS_KEY: ACCOUNTS_KEY,
    LAST_ACTIVE_SLOT_KEY: LAST_ACTIVE_SLOT_KEY,
    QUOTA_CACHE_KEY: QUOTA_CACHE_KEY,
    ARC_LENGTH: Number(TOTAL_ARC_LEN.toFixed(2)),
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    sanitizeSettings: sanitizeSettings,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    loadLocalState: loadLocalState,
    saveAccountInfo: saveAccountInfo,
    saveQuotaSnapshot: saveQuotaSnapshot,
    formatDisplayPercent: formatDisplayPercent,
    formatCountdown: formatCountdown,
    buildArcPath: buildArcPath
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
