# Privacy Policy

**Effective Date:** December 9, 2026

**Quota HUD for Gemini** is built privacy-first. Everything stays on your device—no external servers, no ads, and no tracking.

> **At a Glance:** `100% Local Storage` · `Zero Tracking` · `Only Talks to Gemini` · `Open Source (GPL-3.0)`

## 1. What Data Is Accessed & Stored Locally

- **Usage Quota Numbers:** When you open `gemini.google.com` or click the extension popup, it reads your 5-hour and weekly usage percentages and reset times directly from your active Gemini session. Recent numbers are saved locally in `chrome.storage.local` so the bars appear immediately next time without extra requests.
- **Active Account Label (Optional):** When you are signed into Gemini, the extension reads the active Google account email and plan tier shown on the page solely to tell multiple accounts apart (`/u/0`, `/u/1`, etc.) and show the optional account badge if you enable it. This stays strictly in `chrome.storage.local` on your device.
- **Your Settings:** Your theme, color, and display choices are stored in `chrome.storage.sync` (if you keep Chrome Sync enabled in the Advanced tab) or `chrome.storage.local`.

## 2. Zero External Servers or Third Parties

- **No external servers:** The extension communicates **only** with `https://gemini.google.com/*`.
- **No chat reading or selling:** We never read, log, transmit, sell, or share your prompts, conversations, browsing history, or personal information with anyone.
- **No remote code:** Every script, stylesheet, and icon is packaged locally inside the extension.

## 3. Chrome Permissions Explained

- **`storage`:** Needed only to remember your theme/display settings and cache your latest quota numbers locally.
- **`https://gemini.google.com/*`:** Needed to draw the quota arcs onto the Gemini prompt box and check your own usage page directly from Gemini.

## 4. Questions & Disclaimer

If you have any questions or privacy requests, please open an issue on [GitHub Issues](https://github.com/apintocr/Quota-HUD-for-Gemini/issues).

*Disclaimer: Quota HUD for Gemini is an independent, unofficial browser extension and is not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.*
