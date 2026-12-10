/*
 * Quota HUD for Gemini — Parent Coordinator for Exact-Extension Live Demo
 * Connects the usage simulator sliders & Gemini page Light/Dark toggle to the
 * real extension overlay iframe (demo-ext/stage.html) and real popup iframe (demo-ext/popup/popup.html).
 */
(function () {
  'use strict';

  var PREFIX = 'gq_live_demo_v1:';

  function readKey(k) {
    try {
      var raw = localStorage.getItem(PREFIX + k);
      return raw ? JSON.parse(raw) : undefined;
    } catch (_) {
      return undefined;
    }
  }

  function writeKey(k, v) {
    try {
      localStorage.setItem(PREFIX + k, JSON.stringify(v));
    } catch (_) {}
  }

  function initDemo() {
    var stageFrame = document.getElementById('demo-stage-frame');
    var popupFrame = document.getElementById('demo-popup-frame');
    var fiveInput = document.getElementById('demo-five-range');
    var weekInput = document.getElementById('demo-week-range');
    var fiveOut = document.getElementById('demo-five-val');
    var weekOut = document.getElementById('demo-week-val');
    var hostModeSelect = document.getElementById('demo-host-mode');

    if (!stageFrame || !popupFrame || !fiveInput || !weekInput) return;

    function broadcast(msg, skipWindow) {
      [stageFrame, popupFrame].forEach(function (frame) {
        try {
          if (frame.contentWindow && frame.contentWindow !== skipWindow) {
            frame.contentWindow.postMessage(msg, '*');
          }
        } catch (_) {}
      });
    }

    function getActiveDemoSlot() {
      var settings = readKey('gq_settings');
      if (settings && settings.accountSelection && settings.accountSelection !== 'auto') {
        return settings.accountSelection;
      }
      return 'u0';
    }

    function syncSlidersFromStorage() {
      var slot = getActiveDemoSlot();
      var quotas = readKey('gq_quotas') || {};
      var q = quotas[slot] || quotas.u0;
      if (!q || !q.fiveHour || !q.weekly) return;
      var fiveUsed = Math.min(100, Math.max(0, Math.round(Number(q.fiveHour.percentUsed) || 0)));
      var weekUsed = Math.min(100, Math.max(0, Math.round(Number(q.weekly.percentUsed) || 0)));
      fiveInput.value = String(fiveUsed);
      weekInput.value = String(weekUsed);
      fiveOut.textContent = fiveUsed + '% used (' + (100 - fiveUsed) + '% left)';
      weekOut.textContent = weekUsed + '% used (' + (100 - weekUsed) + '% left)';
    }

    // Relay real chrome.storage changes & auto-size popup iframe (zero scrollbars)
    window.addEventListener('message', function (ev) {
      var msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'gq-demo-popup-height' && Number.isFinite(msg.height)) {
        var nextH = Math.max(420, Math.min(720, Math.ceil(msg.height) + 2));
        popupFrame.style.height = nextH + 'px';
        stageFrame.style.height = Math.max(480, nextH) + 'px';
        return;
      }
      if (msg.type === 'gq-demo-storage-changed') {
        broadcast(msg, ev.source);
        if (msg.changes && msg.changes.gq_settings) {
          syncSlidersFromStorage();
        }
      }
    });

    function pushQuotaSliders() {
      var fiveUsed = Number(fiveInput.value);
      var weekUsed = Number(weekInput.value);
      fiveOut.textContent = fiveUsed + '% used (' + (100 - fiveUsed) + '% left)';
      weekOut.textContent = weekUsed + '% used (' + (100 - weekUsed) + '% left)';

      var now = Date.now();
      var slot = getActiveDemoSlot();
      var quotas = readKey('gq_quotas') || {};
      var oldVal = JSON.parse(JSON.stringify(quotas));
      var existing = quotas[slot] || {};
      quotas[slot] = {
        fiveHour: {
          percentUsed: fiveUsed,
          resetsAtMs: (existing.fiveHour && existing.fiveHour.resetsAtMs > now + 60000)
            ? existing.fiveHour.resetsAtMs
            : now + (slot === 'u1' ? 245 : 134) * 60000,
          resetText: null
        },
        weekly: {
          percentUsed: weekUsed,
          resetsAtMs: (existing.weekly && existing.weekly.resetsAtMs > now + 60000)
            ? existing.weekly.resetsAtMs
            : now + (slot === 'u1' ? 118 : 83) * 3600000,
          resetText: null
        },
        overageCredits: existing.overageCredits || (slot === 'u1' ? 500 : 226),
        tier: existing.tier || (slot === 'u1' ? 'Ultra' : 'Pro'),
        fetchedAt: now
      };
      writeKey('gq_quotas', quotas);
      broadcast({
        type: 'gq-demo-storage-changed',
        areaName: 'local',
        changes: { gq_quotas: { oldValue: oldVal, newValue: quotas } }
      }, null);
    }

    function pushHostMode() {
      var isDark = hostModeSelect.value !== 'light';
      try {
        if (stageFrame.contentWindow) {
          stageFrame.contentWindow.postMessage({ type: 'gq-demo-host-mode', dark: isDark }, '*');
        }
      } catch (_) {}
    }

    fiveInput.addEventListener('input', pushQuotaSliders);
    weekInput.addEventListener('input', pushQuotaSliders);
    hostModeSelect.addEventListener('change', pushHostMode);

    stageFrame.addEventListener('load', function () {
      pushHostMode();
      syncSlidersFromStorage();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemo);
  } else {
    initDemo();
  }
})();
