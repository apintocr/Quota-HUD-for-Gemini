/*
 * Gemini Quotas — Userscript In-Page Settings Modal
 * 100% Trusted Types compliant (zero innerHTML / outerHTML / eval).
 */
(function (root) {
  'use strict';

  var activeBackdrop = null;
  var activeTab = 'general';
  var showingChangelog = false;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function closeModal() {
    if (activeBackdrop && activeBackdrop.parentNode) {
      activeBackdrop.parentNode.removeChild(activeBackdrop);
    }
    activeBackdrop = null;
    showingChangelog = false;
  }

  function makeToggleRow(label, desc, checked, onChange) {
    var row = el('label', 'gq-us-row');
    var left = el('div');
    left.appendChild(el('span', null, label));
    if (desc) left.appendChild(el('span', 'gq-us-row-desc', desc));

    var input = el('input', 'gq-us-checkbox');
    input.type = 'checkbox';
    input.checked = Boolean(checked);
    input.addEventListener('change', function () {
      onChange(input.checked);
    });

    row.appendChild(left);
    row.appendChild(input);
    return row;
  }

  function makeSelectRow(label, desc, value, options, onChange) {
    var row = el('div', 'gq-us-row');
    var left = el('div');
    left.appendChild(el('span', null, label));
    if (desc) left.appendChild(el('span', 'gq-us-row-desc', desc));

    var select = el('select', 'gq-us-select');
    options.forEach(function (opt) {
      var o = el('option', null, opt.label);
      o.value = opt.value;
      if (opt.value === value) o.selected = true;
      select.appendChild(o);
    });
    select.addEventListener('change', function () {
      onChange(select.value);
    });

    row.appendChild(left);
    row.appendChild(select);
    return row;
  }

  async function renderModalBody(bodyEl, statusEl) {
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);

    var settings = await root.GQConfig.loadSettings();
    var localState = await root.GQConfig.loadLocalState();
    var slotInfo = root.GQClient
      ? root.GQClient.parseSlotFromPath(window.location.pathname)
      : { slotKey: 'u0' };
    var activeSlot = settings.accountSelection === 'auto'
      ? (slotInfo.slotKey || localState.lastActiveSlot || 'u0')
      : settings.accountSelection;
    var snap = localState.quotas ? localState.quotas[activeSlot] : null;

    if (statusEl) {
      while (statusEl.firstChild) statusEl.removeChild(statusEl.firstChild);
      var s1 = el('div', 'gq-us-stat');
      s1.appendChild(el('span', 'gq-us-stat-label', '5-Hour Window'));
      s1.appendChild(el('span', 'gq-us-stat-val', snap && snap.fiveHour
        ? root.GQConfig.formatDisplayPercent(snap.fiveHour.percentUsed, settings.displayMode) + '% (' +
          root.GQConfig.formatCountdown(snap.fiveHour.resetsAtMs, snap.fiveHour.resetText) + ')'
        : '--'));
      var s2 = el('div', 'gq-us-stat');
      s2.appendChild(el('span', 'gq-us-stat-label', 'Weekly Window'));
      s2.appendChild(el('span', 'gq-us-stat-val', snap && snap.weekly
        ? root.GQConfig.formatDisplayPercent(snap.weekly.percentUsed, settings.displayMode) + '% (' +
          root.GQConfig.formatCountdown(snap.weekly.resetsAtMs, snap.weekly.resetText) + ')'
        : '--'));
      statusEl.appendChild(s1);
      statusEl.appendChild(s2);
    }

    if (showingChangelog) {
      var list = el('div', 'gq-us-changelog-list');
      var entries = (root.GQChangelog && root.GQChangelog.entries) || [];
      entries.forEach(function (entry) {
        var item = el('div', 'gq-us-cl-item');
        item.appendChild(el('h4', null, 'v' + entry.version + ' · ' + (entry.date || '')));
        var ul = el('ul');
        (entry.changes || []).forEach(function (txt) {
          ul.appendChild(el('li', null, txt));
        });
        item.appendChild(ul);
        list.appendChild(item);
      });
      bodyEl.appendChild(list);
      return;
    }

    var save = function (partial) {
      root.GQConfig.saveSettings(partial).then(function () {
        if (statusEl) renderModalBody(bodyEl, statusEl);
      });
    };

    if (activeTab === 'general') {
      bodyEl.appendChild(makeToggleRow('Show curved bars', 'Display 5h and weekly arcs', settings.showBars, function (v) {
        save({ showBars: v });
      }));
      bodyEl.appendChild(makeToggleRow('Show outside numbers', 'Display % next to each bar', settings.showOutsideLabels, function (v) {
        save({ showOutsideLabels: v });
      }));
      bodyEl.appendChild(makeToggleRow('Show reset times on screen', 'Display countdowns without hovering', settings.showResetOnUi, function (v) {
        save({ showResetOnUi: v });
      }));
      bodyEl.appendChild(makeToggleRow('Show active account badge', 'Display active Google account tag', settings.showAccountBadge, function (v) {
        save({ showAccountBadge: v });
      }));
      bodyEl.appendChild(makeSelectRow('Label size', null, settings.labelSize, [
        { value: '10px', label: 'Small (10px)' },
        { value: '12px', label: 'Medium (12px)' },
        { value: '14px', label: 'Large (14px)' }
      ], function (v) {
        save({ labelSize: v });
      }));
    } else if (activeTab === 'theme') {
      bodyEl.appendChild(makeSelectRow('Appearance', 'Match Gemini or force Light/Dark', settings.appearance, [
        { value: 'auto', label: 'Auto' },
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' }
      ], function (v) {
        save({ appearance: v });
      }));
      bodyEl.appendChild(makeSelectRow('Color Theme', null, settings.colorTheme, [
        { value: 'classic', label: 'Classic (Blue & Orange)' },
        { value: 'emerald-violet', label: 'Forest (Green & Purple)' },
        { value: 'cyan-rose', label: 'Coral (Cyan & Rose)' },
        { value: 'monochrome', label: 'Mono (Grayscale)' }
      ], function (v) {
        save({ colorTheme: v });
      }));
      bodyEl.appendChild(makeToggleRow('High Contrast', 'Sharper bars and text', settings.highContrast, function (v) {
        save({ highContrast: v });
      }));
    } else {
      bodyEl.appendChild(makeSelectRow('Display Mode', 'Show Remaining or Used %', settings.displayMode, [
        { value: 'remaining', label: 'Remaining %' },
        { value: 'used', label: 'Used %' }
      ], function (v) {
        save({ displayMode: v });
      }));

      var acctOptions = [{ value: 'auto', label: 'Auto (active tab)' }];
      var accounts = localState.accounts || {};
      Object.keys(accounts).sort().forEach(function (k) {
        var a = accounts[k];
        acctOptions.push({ value: k, label: a.email ? (k + ' · ' + a.email) : k });
      });
      bodyEl.appendChild(makeSelectRow('Account', null, settings.accountSelection, acctOptions, function (v) {
        save({ accountSelection: v });
      }));
    }
  }

  function openModal() {
    if (activeBackdrop) {
      closeModal();
      return;
    }

    var backdrop = el('div', 'gq-us-backdrop');
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    var modal = el('div', 'gq-us-modal');
    var header = el('div', 'gq-us-header');
    var titleWrap = el('div', 'gq-us-title-wrap');
    titleWrap.appendChild(el('span', 'gq-us-title', 'Quota HUD for Gemini'));
    titleWrap.appendChild(el('span', 'gq-us-sub', 'Userscript Edition'));
    var closeBtn = el('button', 'gq-us-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close settings');
    closeBtn.addEventListener('click', closeModal);
    header.appendChild(titleWrap);
    header.appendChild(closeBtn);

    var statusEl = el('div', 'gq-us-status');
    var tabsEl = el('div', 'gq-us-tabs');
    var bodyEl = el('div', 'gq-us-body');

    var tabDefs = [
      { id: 'general', label: 'General' },
      { id: 'theme', label: 'Theme' },
      { id: 'advanced', label: 'Advanced' }
    ];
    var tabButtons = [];

    function syncTabs() {
      tabsEl.style.display = showingChangelog ? 'none' : 'grid';
      tabButtons.forEach(function (btn) {
        if (btn.dataset.tab === activeTab) btn.classList.add('active');
        else btn.classList.remove('active');
      });
    }

    tabDefs.forEach(function (t) {
      var btn = el('button', 'gq-us-tab', t.label);
      btn.type = 'button';
      btn.dataset.tab = t.id;
      btn.addEventListener('click', function () {
        activeTab = t.id;
        showingChangelog = false;
        syncTabs();
        renderModalBody(bodyEl, statusEl);
      });
      tabButtons.push(btn);
      tabsEl.appendChild(btn);
    });

    var footer = el('div', 'gq-us-footer');
    var ver = typeof root.GQ_USERSCRIPT_VERSION === 'string' ? root.GQ_USERSCRIPT_VERSION : '1.0.0';
    footer.appendChild(el('span', null, 'v' + ver + ' · 100% Local'));
    var clBtn = el('button', 'gq-us-link-btn', 'Changelog');
    clBtn.type = 'button';
    clBtn.addEventListener('click', function () {
      showingChangelog = !showingChangelog;
      clBtn.textContent = showingChangelog ? 'Back to Settings' : 'Changelog';
      syncTabs();
      renderModalBody(bodyEl, statusEl);
    });
    footer.appendChild(clBtn);

    modal.appendChild(header);
    modal.appendChild(statusEl);
    modal.appendChild(tabsEl);
    modal.appendChild(bodyEl);
    modal.appendChild(footer);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    activeBackdrop = backdrop;
    syncTabs();
    renderModalBody(bodyEl, statusEl);
  }

  root.GQOpenSettingsModal = openModal;

  if (typeof GM_registerMenuCommand === 'function') {
    try {
      GM_registerMenuCommand('⚙ Quota HUD Settings', openModal);
    } catch (_) {
      // Ignore if menu registration is unavailable
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
