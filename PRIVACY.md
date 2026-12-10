# Privacy Policy — Quota HUD for Gemini

**Effective Date:** December 9, 2026

**Quota HUD for Gemini** is an independent, local-first Chrome extension designed to display your 5-hour rolling and weekly Gemini usage limits directly on the `gemini.google.com` prompt bar and in the extension popup.

## 1. Data Accessed & Stored Locally
- **Usage Quota Data:** When you visit `gemini.google.com` or open the extension popup, the extension reads your 5-hour and weekly usage percentages and reset timestamps directly from your active `gemini.google.com` session. Recent snapshots are cached locally in `chrome.storage.local` so the UI renders immediately without redundant network requests.
- **Active Account Identifier (Optional):** When you are signed in on `gemini.google.com`, the extension reads the active account email address and plan tier displayed on the page solely to support multi-account selection (`/u/0`, `/u/1`, etc.) and the optional on-screen account badge. This information is stored only in `chrome.storage.local` on your device.
- **User Preferences:** Your display and theme settings (e.g., color theme, label size, light/dark preference) are stored in `chrome.storage.sync` (if Chrome Sync is enabled in the extension's Advanced tab) or `chrome.storage.local`.

## 2. Zero External Servers or Tracking
- **No external servers:** The extension communicates **only** with `https://gemini.google.com/*` using your existing browser session.
- **No analytics or telemetry:** We do not collect, log, transmit, sell, or share any personal information, browsing history, prompts, or usage data with any third party.
- **No remote code:** All JavaScript, CSS, HTML, and icon assets are packaged locally inside the extension.

## 3. Permissions Justification
- `storage`: Required to save your UI/theme preferences and cache recent quota snapshots locally.
- `https://gemini.google.com/*`: Required to display the quota overlay on the Gemini prompt bar and read your authenticated usage limits from `gemini.google.com`.

## 4. Contact & Disclaimer
For questions or privacy requests, please open an issue on [GitHub](https://github.com/apintocr/Quota-HUD-for-Gemini/issues).

*Disclaimer: Quota HUD for Gemini is an independent, unofficial browser extension and is not affiliated with, endorsed by, or sponsored by Google LLC.*
