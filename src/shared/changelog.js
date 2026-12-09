/*
 * Quota HUD for Gemini — In-Popup Changelog & Author Metadata
 * Loaded only by src/popup/popup.html (zero overhead on gemini.google.com).
 */
(function (root) {
  'use strict';

  root.GQChangelog = {
    version: '1.0.0',
    author: {
      name: 'António Pinto',
      bio: "I'm just a passionate guy from Portugal creating projects and developing tools that I find useful for me and others."
    },
    entries: [
      {
        version: '1.0.0',
        date: '2026-12-09',
        changes: [
          'Initial release of Quota HUD for Gemini.',
          'Dual 5-hour & weekly curved usage arcs with constant-length C-to-L morphing on multi-line prompts.',
          'Unified hover tooltip with live reset countdowns and outside percentage labels.',
          '3-tab settings popup with 4 auto-adapting themes, High Contrast mode, and Remaining/Used toggle.',
          'Zero background service worker (minimal RAM and CPU usage) and 100% local-first privacy.'
        ]
      }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
