/*
 * Gemini Quotas — Extension Popup Controller
 * Trusted-Types safe (zero innerHTML). Reads cached quotas instantly and
 * refreshes on demand if stale (> 60s) or when the user clicks Refresh.
 */
(function () {
  'use strict';

  var GQConfig = window.GQConfig;
  var GQClient = window.GQClient;
  if (!GQConfig || !GQClient) return;

  var html = document.documentElement;
  var state = {
    settings: GQConfig.sanitizeSettings({}),
    accounts: {},
    quotas: {},
    lastActiveSlot: 'u0',
    activeTab: 'general'
  };

  var refs = {
    headerAccount: document.getElementById('header-account-label'),
    refreshBtn: document.getElementById('refresh-btn'),
    quickToggle: document.getElementById('mode-quick-toggle'),
    iconSun: document.getElementById('mode-icon-sun'),
    iconMoon: document.getElementById('mode-icon-moon'),
    stripFivePct: document.getElementById('strip-five-pct'),
    stripFiveReset: document.getElementById('strip-five-reset'),
    stripWeekPct: document.getElementById('strip-week-pct'),
    stripWeekReset: document.getElementById('strip-week-reset'),
    previewLeftPct: document.getElementById('preview-left-pct'),
    previewRightPct: document.getElementById('preview-right-pct'),
    optShowBars: document.getElementById('opt-show-bars'),
    optShowLabels: document.getElementById('opt-show-labels'),
    optShowReset: document.getElementById('opt-show-reset'),
    optShowBadge: document.getElementById('opt-show-badge'),
    optHighContrast: document.getElementById('opt-high-contrast'),
    optSyncSettings: document.getElementById('opt-sync-settings'),
    accountSelect: document.getElementById('account-select'),
    changelogToggle: document.getElementById('changelog-toggle'),
    changelogBack: document.getElementById('changelog-back'),
    changelogList: document.getElementById('changelog-list'),
    authorCard: document.getElementById('author-card')
  };

  function resolveMode(appearance) {
    if (appearance === 'light' || appearance === 'dark') return appearance;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }

  function getActiveSlotKey() {
    if (state.settings.accountSelection && state.settings.accountSelection !== 'auto') {
      return state.settings.accountSelection;
    }
    return state.lastActiveSlot || 'u0';
  }

  function renderTheme() {
    var mode = resolveMode(state.settings.appearance);
    html.setAttribute('data-gq-theme', state.settings.colorTheme);
    html.setAttribute('data-gq-mode', mode);
    html.setAttribute('data-gq-hc', state.settings.highContrast ? 'true' : 'false');

    var isDark = mode === 'dark';
    refs.iconSun.classList.toggle('gq-hidden', !isDark);
    refs.iconMoon.classList.toggle('gq-hidden', isDark);
  }

  function renderControls() {
    var s = state.settings;
    refs.optShowBars.checked = s.showBars;
    refs.optShowLabels.checked = s.showOutsideLabels;
    refs.optShowReset.checked = s.showResetOnUi;
    refs.optShowBadge.checked = s.showAccountBadge;
    refs.optHighContrast.checked = s.highContrast;
    refs.optSyncSettings.checked = s.syncSettings;

    document.querySelectorAll('[data-size]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-size') === s.labelSize);
    });
    document.querySelectorAll('[data-appearance]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-appearance') === s.appearance);
    });
    document.querySelectorAll('[data-theme-choice]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-theme-choice') === s.colorTheme);
    });
    document.querySelectorAll('[data-display-mode]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-display-mode') === s.displayMode);
    });
  }

  function renderAccountsDropdown() {
    var select = refs.accountSelect;
    while (select.firstChild) select.removeChild(select.firstChild);

    var autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = 'Auto-detect from active Gemini tab';
    select.appendChild(autoOpt);

    Object.keys(state.accounts).sort().forEach(function (slotKey) {
      var acct = state.accounts[slotKey];
      var opt = document.createElement('option');
      opt.value = slotKey;
      var label = acct.email || ('Account ' + slotKey);
      if (acct.tier) label += ' (' + acct.tier + ')';
      opt.textContent = label;
      select.appendChild(opt);
    });

    var target = state.settings.accountSelection || 'auto';
    if (target !== 'auto' && !state.accounts[target]) {
      var customOpt = document.createElement('option');
      customOpt.value = target;
      customOpt.textContent = target;
      select.appendChild(customOpt);
    }
    select.value = target;
  }

  function renderQuotaStrip() {
    var slotKey = getActiveSlotKey();
    var acct = state.accounts[slotKey];
    var quota = state.quotas[slotKey];

    if (acct && acct.email) {
      refs.headerAccount.textContent = acct.tier ? acct.email + ' · ' + acct.tier : acct.email;
    } else if (Object.keys(state.accounts).length > 0) {
      refs.headerAccount.textContent = slotKey === 'u0' ? 'Default Gemini session' : 'Session ' + slotKey;
    } else {
      refs.headerAccount.textContent = 'Open gemini.google.com to link';
    }

    if (!quota || !quota.fiveHour || !quota.weekly) {
      refs.stripFivePct.textContent = '--%';
      refs.stripWeekPct.textContent = '--%';
      refs.stripFiveReset.textContent = 'Not synced yet';
      refs.stripWeekReset.textContent = 'Not synced yet';
      refs.previewLeftPct.textContent = '62%';
      refs.previewRightPct.textContent = '14%';
      return;
    }

    var mode = state.settings.displayMode;
    var fiveVal = GQConfig.formatDisplayPercent(quota.fiveHour.percentUsed, mode);
    var weekVal = GQConfig.formatDisplayPercent(quota.weekly.percentUsed, mode);
    var fiveCd = GQConfig.formatCountdown(quota.fiveHour.resetsAtMs, quota.fiveHour.resetText);
    var weekCd = GQConfig.formatCountdown(quota.weekly.resetsAtMs, quota.weekly.resetText);

    refs.stripFivePct.textContent = fiveVal + '%';
    refs.stripWeekPct.textContent = weekVal + '%';
    refs.stripFiveReset.textContent = 'Resets in ' + fiveCd;
    refs.stripWeekReset.textContent = 'Resets in ' + weekCd;
    refs.previewLeftPct.textContent = fiveVal + '%';
    refs.previewRightPct.textContent = weekVal + '%';
  }

  async function refreshTargetQuota(force) {
    var slotKey = getActiveSlotKey();
    var acct = state.accounts[slotKey];
    var cached = state.quotas[slotKey];
    if (!force && !GQClient.isQuotaStale(cached)) return;

    refs.refreshBtn.classList.add('is-spinning');
    var slotInfo = acct && acct.pathPrefix !== undefined
      ? { slotKey: slotKey, pathPrefix: acct.pathPrefix }
      : { slotKey: slotKey, pathPrefix: slotKey === 'u0' ? '' : '/' + slotKey.replace(/^u/, 'u/') };

    var snapshot = await GQClient.fetchQuotaForSlot(slotInfo, { force: Boolean(force) });
    refs.refreshBtn.classList.remove('is-spinning');

    if (snapshot) {
      state.quotas[slotKey] = snapshot;
      renderQuotaStrip();
    }
  }

  async function updateSettings(partial) {
    state.settings = await GQConfig.saveSettings(partial);
    renderTheme();
    renderControls();
    renderQuotaStrip();
  }

  function getExtensionVersion() {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) {
      return chrome.runtime.getManifest().version || '1.0.0';
    }
    return (window.GQChangelog && window.GQChangelog.version) || '1.0.0';
  }

  function showTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.gq-tab').forEach(function (t) {
      var active = t.getAttribute('data-tab') === tabName;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.gq-panel').forEach(function (p) {
      p.classList.toggle('gq-hidden', p.id !== 'panel-' + tabName);
    });
  }

  function showChangelog(visible) {
    if (visible) {
      document.querySelectorAll('.gq-panel').forEach(function (p) {
        p.classList.toggle('gq-hidden', p.id !== 'panel-changelog');
      });
    } else {
      showTab(state.activeTab || 'general');
    }
  }

  function renderChangelog() {
    var ver = getExtensionVersion();
    refs.changelogToggle.textContent = 'v' + ver + ' · Changelog';

    var data = window.GQChangelog;
    if (!data) return;

    while (refs.changelogList.firstChild) {
      refs.changelogList.removeChild(refs.changelogList.firstChild);
    }

    (data.entries || []).forEach(function (entry) {
      var card = document.createElement('div');
      card.className = 'gq-changelog-entry';

      var meta = document.createElement('div');
      meta.className = 'gq-changelog-meta';

      var verEl = document.createElement('span');
      verEl.className = 'gq-changelog-ver';
      verEl.textContent = 'v' + entry.version;

      var dateEl = document.createElement('span');
      dateEl.className = 'gq-changelog-date';
      dateEl.textContent = entry.date || '';

      meta.appendChild(verEl);
      meta.appendChild(dateEl);

      var ul = document.createElement('ul');
      ul.className = 'gq-changelog-items';
      (entry.changes || []).forEach(function (line) {
        var li = document.createElement('li');
        li.textContent = line;
        ul.appendChild(li);
      });

      card.appendChild(meta);
      card.appendChild(ul);
      refs.changelogList.appendChild(card);
    });

    while (refs.authorCard.firstChild) {
      refs.authorCard.removeChild(refs.authorCard.firstChild);
    }
    if (data.author) {
      var nameEl = document.createElement('div');
      nameEl.className = 'gq-author-name';
      nameEl.textContent = data.author.name;

      var bioEl = document.createElement('p');
      bioEl.className = 'gq-author-bio';
      bioEl.textContent = data.author.bio;

      refs.authorCard.appendChild(nameEl);
      refs.authorCard.appendChild(bioEl);
    }
  }

  function bindEvents() {
    document.querySelectorAll('.gq-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        showTab(tab.getAttribute('data-tab'));
      });
    });

    refs.changelogToggle.addEventListener('click', function () {
      var isClosed = document.getElementById('panel-changelog').classList.contains('gq-hidden');
      showChangelog(isClosed);
    });

    refs.changelogBack.addEventListener('click', function () {
      showChangelog(false);
    });

    refs.refreshBtn.addEventListener('click', function () {
      refreshTargetQuota(true);
    });

    refs.quickToggle.addEventListener('click', function () {
      var currentMode = resolveMode(state.settings.appearance);
      updateSettings({ appearance: currentMode === 'dark' ? 'light' : 'dark' });
    });

    refs.optShowBars.addEventListener('change', function () {
      updateSettings({ showBars: refs.optShowBars.checked });
    });
    refs.optShowLabels.addEventListener('change', function () {
      updateSettings({ showOutsideLabels: refs.optShowLabels.checked });
    });
    refs.optShowReset.addEventListener('change', function () {
      updateSettings({ showResetOnUi: refs.optShowReset.checked });
    });
    refs.optShowBadge.addEventListener('change', function () {
      updateSettings({ showAccountBadge: refs.optShowBadge.checked });
    });
    refs.optHighContrast.addEventListener('change', function () {
      updateSettings({ highContrast: refs.optHighContrast.checked });
    });
    refs.optSyncSettings.addEventListener('change', function () {
      updateSettings({ syncSettings: refs.optSyncSettings.checked });
    });

    document.querySelectorAll('[data-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateSettings({ labelSize: btn.getAttribute('data-size') });
      });
    });

    document.querySelectorAll('[data-appearance]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateSettings({ appearance: btn.getAttribute('data-appearance') });
      });
    });

    document.querySelectorAll('[data-theme-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateSettings({ colorTheme: btn.getAttribute('data-theme-choice') });
      });
    });

    document.querySelectorAll('[data-display-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateSettings({ displayMode: btn.getAttribute('data-display-mode') });
      });
    });

    refs.accountSelect.addEventListener('change', async function () {
      await updateSettings({ accountSelection: refs.accountSelect.value });
      refreshTargetQuota(false);
    });
  }

  async function init() {
    var loaded = await Promise.all([GQConfig.loadSettings(), GQConfig.loadLocalState()]);
    state.settings = loaded[0];
    state.accounts = loaded[1].accounts || {};
    state.quotas = loaded[1].quotas || {};
    state.lastActiveSlot = loaded[1].lastActiveSlot || 'u0';

    renderTheme();
    renderControls();
    renderAccountsDropdown();
    renderQuotaStrip();
    renderChangelog();
    bindEvents();

    refreshTargetQuota(false);
  }

  init();
})();
