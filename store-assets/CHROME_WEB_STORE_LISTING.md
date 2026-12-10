# Chrome Web Store Listing — Quota HUD for Gemini

## Basic Store Listing
- **Name (20 / 45 chars):** `Quota HUD for Gemini`
- **Summary (88 / 132 chars):** `See your remaining Google Gemini 5-hour and weekly limits directly on the typing box.`
- **Category:** `Workflow & Planning`
- **Language:** `English`
- **Privacy Policy URL:** `https://apintocr.github.io/Quota-HUD-for-Gemini/privacy.html`
- **Homepage URL:** `https://apintocr.github.io/Quota-HUD-for-Gemini/`
- **Support URL:** `https://github.com/apintocr/Quota-HUD-for-Gemini/issues`

## Detailed Description
```text
I built Quota HUD for Gemini because every other tracker I tried either looked clunky or added too much clutter on top of Gemini's clean chat screen—and not all of them kept your data private. So I built one from the ground up with speed, simplicity, and privacy first.

Quota HUD for Gemini puts two thin, curved progress bars directly onto the left and right edges of the "Ask Gemini" typing box on gemini.google.com:
• Left bar: 5-hour usage limit
• Right bar: Weekly usage limit

No more leaving your chat to check if you are about to run out.

KEY FEATURES
• Clear Curved Bars: Shows your 5-hour and weekly remaining limits directly on the edges of the typing box.
• Hover for Reset Times: Point your mouse over either bar to see both percentages and exact reset countdowns (for example, "Resets in 2h 14m" and "Resets in 3d 11h").
• Easy 3-Tab Settings (General / Theme / Advanced):
  - Show or hide the curved bars, percentage numbers, inline reset times, and active account badge
  - Adjust text size (10px / 12px / 14px)
  - Auto mode (matches Gemini's Light/Dark look), or force Light or Dark
  - 4 color themes (Classic, Forest, Coral, Mono) + High Contrast mode
  - Switch between Remaining % and Used % display modes
  - Multi-account support (/u/0, /u/1, etc.) and optional Chrome settings sync

BUILT FOR SPEED & PRIVACY
• Minimal RAM & CPU Usage: Runs only when Gemini is open—no background service worker, no constant polling timers, and no external fonts.
• 100% Local & Private: Talks only to your open gemini.google.com tab. Zero external servers, zero analytics, and zero tracking.

PROUDLY CRAFTED WITH
Designed by António Pinto, prototyped on Google Stitch, and coded with Antigravity.

UPDATES, BUGS & SUGGESTIONS
Please use GitHub to report any issues or suggest new features:
https://github.com/apintocr/Quota-HUD-for-Gemini/issues

ABOUT THE AUTHOR
António Pinto — I'm just a passionate guy from Portugal creating projects and developing tools that I find useful for me and others.

CHANGELOG (v1.0.0)
• Initial release: dual curved 5-hour & weekly usage bars, hover reset countdown tooltip, 3-tab settings popup, 4 auto-adapting themes + High Contrast mode, Remaining/Used toggle, and multi-account support.

OPEN SOURCE LICENSE
Free and open source under GNU GPL-3.0:
https://github.com/apintocr/Quota-HUD-for-Gemini

DISCLAIMER
This is an independent, unofficial browser extension and is not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.
```

## Store Gallery Screenshots (`1280×800`, 24-bit RGB PNGs — Upload in Order)
1. `store-assets/promo-1-major-features.png` — Major Features Overview (branded)
2. `store-assets/screenshot-1-tooltip.png` — Close-up Curved Bars & Hover Tooltip
3. `store-assets/screenshot-3-popup.png` — All 3 Settings Tabs (General, Theme, Advanced)
4. `store-assets/promo-2-themes-customization.png` — 4 Auto-Adapting Color Themes (branded)
5. `store-assets/promo-3-privacy-performance.png` — 100% Local Privacy & Minimal RAM/CPU (branded)

## Privacy Practices Tab (Reviewer Justifications)
- **Single Purpose Description:**
  `Displays the user's 5-hour and weekly usage quota progress and reset timers directly on the gemini.google.com typing box and toolbar popup.`
- **`storage` Permission Justification:**
  `Stores user display and theme preferences (via chrome.storage.sync or chrome.storage.local) and caches recent per-account quota snapshots locally so the UI renders immediately without redundant requests.`
- **Host Permission (`https://gemini.google.com/*`) Justification:**
  `Required to inject the quota bar overlay onto the gemini.google.com typing box and read the user's own authenticated usage limits directly from gemini.google.com.`
- **Are you using remote code?**
  `No, I am not using Remote code`
- **Data Usage Disclosures:**
  - Disclose **Personally identifiable information** (active Google account email address read from the page DOM solely for local multi-account selection and optional on-screen badge — never transferred off-device, never sold, never used for ads/lending).
  - Check all three required Chrome Web Store certifications.
