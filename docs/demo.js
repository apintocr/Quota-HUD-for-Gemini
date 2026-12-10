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

    // Relay real chrome.storage changes & auto-size popup iframe (zero scrollbars)
    window.addEventListener('message', function (ev) {
      var msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'gq-demo-popup-height' && Number.isFinite(msg.height)) {
        var nextH = Math.max(460, Math.min(720, Math.ceil(msg.height) + 2));
        popupFrame.style.height = nextH + 'px';
        stageFrame.style.height = Math.max(520, nextH) + 'px';
        return;
      }
      if (msg.type === 'gq-demo-storage-changed') {
        broadcast(msg, ev.source);
      }
    });

    function pushQuotaSliders() {
      var fiveUsed = Number(fiveInput.value);
      var weekUsed = Number(weekInput.value);
      fiveOut.textContent = fiveUsed + '% used (' + (100 - fiveUsed) + '% left)';
      weekOut.textContent = weekUsed + '% used (' + (100 - weekUsed) + '% left)';

      var now = Date.now();
      var quotas = readKey('gq_quotas') || {};
      var oldVal = JSON.parse(JSON.stringify(quotas));
      quotas.u0 = {
        fiveHour: { percentUsed: fiveUsed, resetsAtMs: now + 134 * 60000, resetText: null },
        weekly: { percentUsed: weekUsed, resetsAtMs: now + 83 * 3600000, resetText: null },
        overageCredits: 226,
        tier: 'Pro',
        fetchedAt: now
      };
      if (!quotas.u1) {
        quotas.u1 = {
          fiveHour: { percentUsed: 15, resetsAtMs: now + 245 * 60000, resetText: null },
          weekly: { percentUsed: 42, resetsAtMs: now + 118 * 3600000, resetText: null },
          overageCredits: 500,
          tier: 'Ultra',
          fetchedAt: now
        };
      }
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
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemo);
  } else {
    initDemo();
  }
})();
