# Chrome Web Store Listing — Quota HUD for Gemini

## Basic Store Listing
- **Name (20 / 45 chars):** `Quota HUD for Gemini`
- **Summary (96 / 132 chars):** `Lightweight 5-hour and weekly usage quota arcs integrated directly onto the Gemini web prompt bar.`
- **Category:** `Productivity`
- **Language:** `English`
- **Privacy Policy URL:** `https://github.com/apintocr/quota-hud-for-gemini/blob/main/PRIVACY.md`

## Detailed Description
```text
I built Quota HUD for Gemini because existing quota trackers felt clunky or added too much visual clutter to Gemini's clean interface—and not all of them were fully local or private. So I built one from the ground up with performance, minimalism, and privacy first.

Quota HUD for Gemini layers two subtle, symmetrical curved progress arcs directly onto the left and right edges of the gemini.google.com prompt bar:
• Left arc: 5-hour rolling usage window
• Right arc: Weekly usage window

KEY FEATURES
• Glanceable Curved Arcs: Hugs the prompt pill cleanly in single-line mode and smoothly morphs into bottom-anchored rounded brackets with a smooth top curve as your prompt grows to multiple lines.
• Unified Hover Tooltip: Hover or focus either arc to view both windows and exact reset countdowns (e.g., "Resets in 2h 14m" and "Resets in 3d 11h").
• Customizable 3-Tab Popup (General / Theme / Advanced):
  - Toggle curved bars, outside percentage labels, inline reset countdowns, and active account badge
  - Adjust label font size (10px / 12px / 14px)
  - Choose Auto (matches Gemini Light/Dark), Light, or Dark appearance
  - 4 auto-adapting color themes (Classic, Forest, Coral, Mono) + High Contrast mode
  - Switch between Remaining % and Used % display modes
  - Multi-account support (/u/0, /u/1, etc.) and optional Chrome settings sync

BUILT FOR ZERO BLOAT & PRIVACY
• Minimal RAM & CPU Usage: Uses no background service worker and no background polling timers. Refreshes strictly on demand (page load, after prompt completion, tab focus, or popup open).
• 100% Local & Private: Communicates only with your active gemini.google.com session. No external servers, no analytics, no tracking, and no third-party scripts.

PROUDLY CRAFTED WITH
Designed by António Pinto, prototyped on Google Stitch, and coded with Antigravity.

UPDATES, BUGS & SUGGESTIONS
I intend to keep this extension updated—please use GitHub to report any issues or suggest new features:
https://github.com/apintocr/quota-hud-for-gemini/issues

ABOUT THE AUTHOR
António Pinto — I'm just a passionate guy from Portugal creating projects and developing tools that I find useful for me and others.

CHANGELOG (v1.0.0)
• Initial release: dual curved 5-hour & weekly usage arcs with constant-length C-to-L multi-line morphing, unified hover tooltip, 3-tab settings popup, 4 auto-adapting themes + High Contrast mode, Remaining/Used toggle, and multi-account support.

OPEN SOURCE LICENSE
Free and open source under GNU GPL-3.0:
https://github.com/apintocr/quota-hud-for-gemini

DISCLAIMER
This is an independent, unofficial browser extension and is not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.
```

## Privacy Practices Tab (Reviewer Justifications)
- **Single Purpose Description:**
  `Displays the user's 5-hour and weekly usage quota progress and reset timers directly on the gemini.google.com prompt bar and toolbar popup.`
- **`storage` Permission Justification:**
  `Stores user display and theme preferences (via chrome.storage.sync or chrome.storage.local) and caches recent per-account quota snapshots locally so the UI renders immediately without redundant requests.`
- **Host Permission (`https://gemini.google.com/*`) Justification:**
  `Required to inject the quota arc overlay onto the gemini.google.com prompt bar and read the user's own authenticated usage limits directly from gemini.google.com.`
- **Are you using remote code?**
  `No, I am not using Remote code`
- **Data Usage Disclosures:**
  - Disclose **Personally identifiable information** (active Google account email address read from the page DOM solely for local multi-account selection and optional on-screen badge — never transferred off-device, never sold, never used for ads/lending).
  - Check all three required Chrome Web Store certifications.
