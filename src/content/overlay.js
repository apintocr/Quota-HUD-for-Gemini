/*
 * Gemini Quotas — Prompt Bar Overlay Content Script
 * 100% Trusted-Types compliant (zero innerHTML / outerHTML).
 * Zero background polling: refreshes strictly on load, prompt completion, and tab focus.
 */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var GQConfig = window.GQConfig;
  var GQClient = window.GQClient;
  if (!GQConfig || !GQClient) return;

  var state = {
    settings: GQConfig.sanitizeSettings({}),
    accounts: {},
    quotas: {},
    activeSlot: GQClient.parseSlotFromPath(location.pathname),
    lastHeight: 0,
    overlayRoot: null,
    pillEl: null,
    containerEl: null,
    resizeObserver: null,
    promptObserver: null,
    bodyObserver: null,
    domObserver: null,
    ui: null,
    wasGenerating: false,
    postPromptTimer: null,
    resetTickTimer: null
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') node.textContent = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children) {
      children.forEach(function (c) {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (children) {
      children.forEach(function (c) {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  function resolveThemeMode() {
    if (state.settings.appearance === 'light' || state.settings.appearance === 'dark') {
      return state.settings.appearance;
    }
    if (document.body) {
      if (document.body.classList.contains('light-theme')) return 'light';
      if (document.body.classList.contains('dark-theme')) return 'dark';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }

  function getTargetSlotKey() {
    var sel = state.settings.accountSelection;
    if (sel && sel !== 'auto') return sel;
    return state.activeSlot.slotKey;
  }

  function detectAccountFromDom() {
    var slot = GQClient.parseSlotFromPath(location.pathname);
    state.activeSlot = slot;

    var link = document.querySelector('a[href*="SignOutOptions"]');
    var email = null;
    var tier = null;

    if (link) {
      var rawLabel = link.getAttribute('aria-label') || '';
      if (!rawLabel && link.getAttribute('aria-labelledby')) {
        rawLabel = link.getAttribute('aria-labelledby')
          .split(/\s+/)
          .map(function (id) {
            var ref = document.getElementById(id);
            return ref ? ref.textContent : '';
          })
          .join(' ');
      }
      var emailMatch = rawLabel.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
      if (emailMatch) email = emailMatch[1];

      var subEl = document.getElementById('sidenav-mavatar-account-sub-labels-0');
      if (subEl && subEl.textContent.trim()) {
        tier = subEl.textContent.trim();
      }
    }

    if (email || slot.slotKey) {
      GQConfig.saveAccountInfo({
        slotKey: slot.slotKey,
        pathPrefix: slot.pathPrefix,
        email: email || (state.accounts[slot.slotKey] && state.accounts[slot.slotKey].email) || null,
        tier: tier || (state.accounts[slot.slotKey] && state.accounts[slot.slotKey].tier) || null
      });
    }
  }

  function buildOverlayDom() {
    var leftTrack = svgEl('path', { class: 'gq-arc-track' });
    var leftFill = svgEl('path', {
      class: 'gq-arc-fill gq-arc-fill--left',
      'stroke-dasharray': GQConfig.ARC_LENGTH,
      'stroke-dashoffset': GQConfig.ARC_LENGTH
    });
    var leftSvg = svgEl('svg', { class: 'gq-arc-svg', width: 36, height: 64, viewBox: '0 0 36 64' }, [
      leftTrack,
      leftFill
    ]);
    var leftBtn = el('button', {
      type: 'button',
      class: 'gq-arc-btn gq-arc-btn--left',
      'aria-label': '5-hour usage quota'
    }, [leftSvg]);

    var rightTrack = svgEl('path', { class: 'gq-arc-track' });
    var rightFill = svgEl('path', {
      class: 'gq-arc-fill gq-arc-fill--right',
      'stroke-dasharray': GQConfig.ARC_LENGTH,
      'stroke-dashoffset': GQConfig.ARC_LENGTH
    });
    var rightSvg = svgEl('svg', { class: 'gq-arc-svg', width: 36, height: 64, viewBox: '0 0 36 64' }, [
      rightTrack,
      rightFill
    ]);
    var rightBtn = el('button', {
      type: 'button',
      class: 'gq-arc-btn gq-arc-btn--right',
      'aria-label': 'Weekly usage quota'
    }, [rightSvg]);

    var leftPct = el('span', { class: 'gq-outside-pct', text: '--%' });
    var leftReset = el('span', { class: 'gq-outside-reset gq-hidden', text: '' });
    var leftOutside = el('div', { class: 'gq-outside-label gq-outside-label--left' }, [leftPct, leftReset]);

    var rightPct = el('span', { class: 'gq-outside-pct', text: '--%' });
    var rightReset = el('span', { class: 'gq-outside-reset gq-hidden', text: '' });
    var rightOutside = el('div', { class: 'gq-outside-label gq-outside-label--right' }, [rightPct, rightReset]);

    var accountBadge = el('div', { class: 'gq-account-badge gq-hidden', text: '' });

    var tipLeftPct = el('span', { class: 'gq-tooltip-pct gq-tooltip-pct--left', text: '--%' });
    var tipLeftSub = el('p', { class: 'gq-tooltip-sub', text: 'Loading quota...' });
    var tipLeftRow = el('div', { class: 'gq-tooltip-row' }, [
      el('div', { class: 'gq-tooltip-head' }, [
        el('div', { class: 'gq-tooltip-title-wrap' }, [
          el('span', { class: 'gq-dot gq-dot--left' }),
          el('span', { class: 'gq-tooltip-title', text: '5-hour usage' })
        ]),
        tipLeftPct
      ]),
      tipLeftSub
    ]);

    var tipRightPct = el('span', { class: 'gq-tooltip-pct gq-tooltip-pct--right', text: '--%' });
    var tipRightSub = el('p', { class: 'gq-tooltip-sub', text: 'Loading quota...' });
    var tipRightRow = el('div', { class: 'gq-tooltip-row' }, [
      el('div', { class: 'gq-tooltip-head' }, [
        el('div', { class: 'gq-tooltip-title-wrap' }, [
          el('span', { class: 'gq-dot gq-dot--right' }),
          el('span', { class: 'gq-tooltip-title', text: 'Weekly usage' })
        ]),
        tipRightPct
      ]),
      tipRightSub
    ]);

    var tooltip = el('div', {
      class: 'gq-tooltip',
      role: 'tooltip',
      'data-side': 'left',
      'data-visible': 'false'
    }, [tipLeftRow, tipRightRow]);

    var root = el('div', {
      class: 'gq-overlay-root',
      'data-gq-theme': state.settings.colorTheme,
      'data-gq-mode': resolveThemeMode(),
      'data-gq-hc': state.settings.highContrast ? 'true' : 'false'
    }, [leftOutside, rightOutside, leftBtn, rightBtn, accountBadge, tooltip]);

    function showTip(side) {
      tooltip.setAttribute('data-side', side);
      renderData(); // ensure countdown is fresh on hover
      tooltip.setAttribute('data-visible', 'true');
    }

    function hideTip() {
      tooltip.setAttribute('data-visible', 'false');
    }

    leftBtn.addEventListener('mouseenter', function () { showTip('left'); });
    leftBtn.addEventListener('focus', function () { showTip('left'); });
    leftBtn.addEventListener('mouseleave', hideTip);
    leftBtn.addEventListener('blur', hideTip);

    rightBtn.addEventListener('mouseenter', function () { showTip('right'); });
    rightBtn.addEventListener('focus', function () { showTip('right'); });
    rightBtn.addEventListener('mouseleave', hideTip);
    rightBtn.addEventListener('blur', hideTip);

    return {
      root: root,
      leftBtn: leftBtn,
      rightBtn: rightBtn,
      leftSvg: leftSvg,
      rightSvg: rightSvg,
      leftTrack: leftTrack,
      leftFill: leftFill,
      rightTrack: rightTrack,
      rightFill: rightFill,
      leftOutside: leftOutside,
      rightOutside: rightOutside,
      leftPct: leftPct,
      leftReset: leftReset,
      rightPct: rightPct,
      rightReset: rightReset,
      accountBadge: accountBadge,
      tipLeftPct: tipLeftPct,
      tipLeftSub: tipLeftSub,
      tipRightPct: tipRightPct,
      tipRightSub: tipRightSub
    };
  }

  function updateArcGeometry(height, width) {
    if (!state.ui || !state.pillEl) return;
    var h = Math.max(64, Math.round(height || 64));
    var w = Math.max(120, Math.round(width || 660));

    state.ui.root.style.top = state.pillEl.offsetTop + 'px';
    state.ui.root.style.left = state.pillEl.offsetLeft + 'px';
    state.ui.root.style.width = w + 'px';
    state.ui.root.style.height = h + 'px';

    if (h === state.lastHeight) return;
    state.lastHeight = h;

    var leftGeo = GQConfig.buildArcPath(h, 'left');
    var rightGeo = GQConfig.buildArcPath(h, 'right');

    state.ui.leftSvg.setAttribute('height', String(leftGeo.viewBoxHeight));
    state.ui.leftSvg.setAttribute('viewBox', '0 0 36 ' + leftGeo.viewBoxHeight);
    state.ui.leftTrack.setAttribute('d', leftGeo.d);
    state.ui.leftFill.setAttribute('d', leftGeo.d);

    state.ui.rightSvg.setAttribute('height', String(rightGeo.viewBoxHeight));
    state.ui.rightSvg.setAttribute('viewBox', '0 0 36 ' + rightGeo.viewBoxHeight);
    state.ui.rightTrack.setAttribute('d', rightGeo.d);
    state.ui.rightFill.setAttribute('d', rightGeo.d);
  }

  function renderSettings() {
    if (!state.ui) return;
    var s = state.settings;
    var ui = state.ui;

    ui.root.setAttribute('data-gq-theme', s.colorTheme);
    ui.root.setAttribute('data-gq-mode', resolveThemeMode());
    ui.root.setAttribute('data-gq-hc', s.highContrast ? 'true' : 'false');
    ui.root.style.setProperty('--gq-label-size', s.labelSize);

    ui.leftBtn.classList.toggle('gq-hidden', !s.showBars);
    ui.rightBtn.classList.toggle('gq-hidden', !s.showBars);

    ui.leftOutside.classList.toggle('gq-hidden', !s.showOutsideLabels);
    ui.rightOutside.classList.toggle('gq-hidden', !s.showOutsideLabels);

    ui.leftReset.classList.toggle('gq-hidden', !s.showResetOnUi);
    ui.rightReset.classList.toggle('gq-hidden', !s.showResetOnUi);

    ui.accountBadge.classList.toggle('gq-hidden', !s.showAccountBadge);

    if (s.showResetOnUi && !state.resetTickTimer) {
      state.resetTickTimer = window.setInterval(function () {
        if (!document.hidden && state.settings.showResetOnUi) renderData();
      }, 60000);
    } else if (!s.showResetOnUi && state.resetTickTimer) {
      window.clearInterval(state.resetTickTimer);
      state.resetTickTimer = null;
    }
  }

  function renderData() {
    if (!state.ui) return;
    var ui = state.ui;
    var s = state.settings;
    var slotKey = getTargetSlotKey();
    var quota = state.quotas[slotKey];
    var acct = state.accounts[slotKey];

    // Active account badge
    if (acct && (acct.email || acct.tier)) {
      var parts = [];
      if (acct.email) parts.push(acct.email);
      if (acct.tier) parts.push(acct.tier);
      ui.accountBadge.textContent = parts.join(' · ');
    } else {
      ui.accountBadge.textContent = slotKey === 'u0' ? 'Default account' : slotKey;
    }

    if (!quota || !quota.fiveHour || !quota.weekly) {
      ui.leftPct.textContent = '--%';
      ui.rightPct.textContent = '--%';
      ui.leftReset.textContent = '--';
      ui.rightReset.textContent = '--';
      ui.tipLeftPct.textContent = '--%';
      ui.tipRightPct.textContent = '--%';
      ui.tipLeftSub.textContent = 'Syncing usage limits...';
      ui.tipRightSub.textContent = 'Syncing usage limits...';
      ui.leftFill.setAttribute('stroke-dashoffset', String(GQConfig.ARC_LENGTH));
      ui.rightFill.setAttribute('stroke-dashoffset', String(GQConfig.ARC_LENGTH));
      return;
    }

    var modeLabel = s.displayMode === 'used' ? 'used' : 'remaining';
    var leftVal = GQConfig.formatDisplayPercent(quota.fiveHour.percentUsed, s.displayMode);
    var rightVal = GQConfig.formatDisplayPercent(quota.weekly.percentUsed, s.displayMode);

    var leftCd = GQConfig.formatCountdown(quota.fiveHour.resetsAtMs, quota.fiveHour.resetText);
    var rightCd = GQConfig.formatCountdown(quota.weekly.resetsAtMs, quota.weekly.resetText);

    var leftOffset = GQConfig.ARC_LENGTH * (1 - leftVal / 100);
    var rightOffset = GQConfig.ARC_LENGTH * (1 - rightVal / 100);

    ui.leftFill.setAttribute('stroke-dashoffset', leftOffset.toFixed(2));
    ui.rightFill.setAttribute('stroke-dashoffset', rightOffset.toFixed(2));

    ui.leftPct.textContent = leftVal + '%';
    ui.rightPct.textContent = rightVal + '%';
    ui.leftReset.textContent = leftCd;
    ui.rightReset.textContent = rightCd;

    ui.tipLeftPct.textContent = leftVal + '%';
    ui.tipRightPct.textContent = rightVal + '%';
    ui.tipLeftSub.textContent = leftVal + '% ' + modeLabel + ' · Resets in ' + leftCd;
    ui.tipRightSub.textContent = rightVal + '% ' + modeLabel + ' · Resets in ' + rightCd;

    ui.leftBtn.setAttribute('aria-label', '5-hour usage: ' + leftVal + '% ' + modeLabel);
    ui.rightBtn.setAttribute('aria-label', 'Weekly usage: ' + rightVal + '% ' + modeLabel);
  }

  function isPromptGenerating(pill) {
    if (!pill) return false;
    return Boolean(pill.querySelector('button[aria-label*="Stop" i], button[aria-label*="Cancel" i]'));
  }

  function detachOverlay() {
    if (state.resizeObserver) {
      state.resizeObserver.disconnect();
      state.resizeObserver = null;
    }
    if (state.promptObserver) {
      state.promptObserver.disconnect();
      state.promptObserver = null;
    }
    if (state.overlayRoot && state.overlayRoot.parentNode) {
      state.overlayRoot.parentNode.removeChild(state.overlayRoot);
    }
    state.overlayRoot = null;
    state.ui = null;
    state.pillEl = null;
    state.containerEl = null;
    state.lastHeight = 0;
  }

  function attachOverlayIfReady() {
    if (location.pathname.indexOf('/usage') === 0) {
      if (state.overlayRoot) state.overlayRoot.setAttribute('data-gq-hidden', 'true');
      return;
    }

    var pill = document.querySelector('.input-area-container > input-area-v2');
    if (!pill || !pill.parentElement) return;
    if (state.pillEl === pill && state.overlayRoot && state.overlayRoot.isConnected) {
      state.overlayRoot.removeAttribute('data-gq-hidden');
      return;
    }

    detachOverlay();

    var container = pill.parentElement;
    container.classList.add('gq-anchor');
    pill.classList.add('gq-pill-target');

    state.pillEl = pill;
    state.containerEl = container;
    state.ui = buildOverlayDom();
    state.overlayRoot = state.ui.root;
    container.appendChild(state.overlayRoot);

    var rect = pill.getBoundingClientRect();
    updateArcGeometry(rect.height, rect.width);
    renderSettings();
    renderData();

    state.resizeObserver = new ResizeObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var box = entry.borderBoxSize && entry.borderBoxSize[0];
        var h = box ? box.blockSize : entry.contentRect.height;
        var w = box ? box.inlineSize : entry.contentRect.width;
        updateArcGeometry(h, w);
      }
    });
    state.resizeObserver.observe(pill);

    state.wasGenerating = isPromptGenerating(pill);
    state.promptObserver = new MutationObserver(function () {
      var generating = isPromptGenerating(pill);
      if (state.wasGenerating && !generating) {
        if (state.postPromptTimer) window.clearTimeout(state.postPromptTimer);
        state.postPromptTimer = window.setTimeout(function () {
          refreshQuota(true);
        }, 1500);
      }
      state.wasGenerating = generating;
    });
    state.promptObserver.observe(pill, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-label', 'disabled', 'class']
    });
  }

  async function refreshQuota(force) {
    var slotKey = getTargetSlotKey();
    var acct = state.accounts[slotKey];
    var slotInfo = acct && acct.pathPrefix !== undefined
      ? { slotKey: slotKey, pathPrefix: acct.pathPrefix }
      : state.activeSlot;

    var cached = state.quotas[slotKey];
    if (!force && !GQClient.isQuotaStale(cached)) return;

    var snapshot = await GQClient.fetchQuotaForSlot(slotInfo, { force: Boolean(force) });
    if (snapshot) {
      state.quotas[slotKey] = snapshot;
      renderData();
    }
  }

  async function init() {
    var loaded = await Promise.all([GQConfig.loadSettings(), GQConfig.loadLocalState()]);
    state.settings = loaded[0];
    state.accounts = loaded[1].accounts || {};
    state.quotas = loaded[1].quotas || {};

    detectAccountFromDom();
    attachOverlayIfReady();
    refreshQuota(false);

    // Watch body theme class for Auto mode
    if (document.body) {
      state.bodyObserver = new MutationObserver(function () {
        if (state.settings.appearance === 'auto') renderSettings();
      });
      state.bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
      });
    }

    // Watch SPA re-renders only when pill is detached or missing
    state.domObserver = new MutationObserver(function () {
      if (!state.pillEl || !state.pillEl.isConnected) {
        detectAccountFromDom();
        attachOverlayIfReady();
      }
    });
    if (document.body) {
      state.domObserver.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener('popstate', function () {
      detectAccountFromDom();
      attachOverlayIfReady();
      refreshQuota(false);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        renderData();
        refreshQuota(false);
      }
    });

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes) {
        if (changes[GQConfig.SETTINGS_KEY]) {
          state.settings = GQConfig.sanitizeSettings(changes[GQConfig.SETTINGS_KEY].newValue);
          renderSettings();
          renderData();
          refreshQuota(false);
        }
        if (changes[GQConfig.QUOTA_CACHE_KEY]) {
          state.quotas = changes[GQConfig.QUOTA_CACHE_KEY].newValue || {};
          renderData();
        }
        if (changes[GQConfig.ACCOUNTS_KEY]) {
          state.accounts = changes[GQConfig.ACCOUNTS_KEY].newValue || {};
          renderData();
        }
      });
    }
  }

  init();
})();
