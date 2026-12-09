<div align="center">

<img src="store-assets/promo-tile-440x280.png" alt="Quota HUD for Gemini Banner" width="440" />

# Quota HUD for Gemini

**Glanceable 5-hour & weekly usage quota arcs integrated directly onto the Gemini web prompt bar.**

[![Version](https://img.shields.io/badge/version-1.0.0-4285F4?style=flat-square)](CHANGELOG.md)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-F59E0B?style=flat-square)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-34D399?style=flat-square)](manifest.json)
[![Minimal RAM & CPU](https://img.shields.io/badge/RAM%20%26%20CPU-minimal-22D3EE?style=flat-square)](#built-for-performance--privacy-first)
[![100% Local](https://img.shields.io/badge/privacy-100%25%20local-A78BFA?style=flat-square)](PRIVACY.md)

</div>

---

## ✨ Why I Built This

I built **Quota HUD for Gemini** because every alternative I tried either looked clunky or added way too much visual clutter on top of Gemini's clean chat interface—and not all of them were fully local or private.

I wanted something that feels native to `gemini.google.com`, stays completely out of your way, and puts **performance and privacy first**:

- **Minimal Footprint:** No background service worker, no polling timers, and no external fonts or CDNs — designed for minimal RAM and CPU usage.
- **100% Local & Private:** Communicates only with your active `gemini.google.com` session. Zero external servers, zero analytics, zero tracking.
- **Unobtrusive Design:** Just two crisp curved progress arcs hugging the left and right edges of your prompt pill.

> Proudly **designed by António Pinto**, **prototyped on Google Stitch**, and **coded with Antigravity**.

---

## 🚀 Key Features

- **🔵 5-Hour & 🟠 Weekly Arcs:** Symmetrical left (5-hour rolling window) and right (weekly limit) progress arcs layered cleanly onto the Gemini prompt bar.
- **📐 Smooth `C` → `L` Multi-Line Morphing:** Traces exact semicircles on single-line prompts (`64px`) and smoothly unrolls into bottom-anchored rounded brackets with a smooth top curve as your prompt expands—keeping constant bar length and pinned outside `%` labels.
- **💬 Unified Hover Tooltip:** Hover or focus either arc to view both usage windows and exact reset countdowns (`Resets in 2h 14m` / `Resets in 3d 11h`).
- **🎨 3-Tab Settings Popup (`General` / `Theme` / `Advanced`):**
  - Toggle curved bars, outside percentage labels, inline reset countdowns, and active account badge
  - Adjust label font size (`10px` / `12px` / `14px`)
  - **Auto** (syncs with Gemini's Light/Dark theme), **Light**, or **Dark** appearance
  - **4 auto-adapting color themes** (**Classic**, **Forest**, **Coral**, **Mono**) + **High Contrast** mode
  - Switch between **Remaining %** and **Used %** display modes
  - Multi-account support (`/u/0`, `/u/1`, ...) and optional Chrome settings sync
  - Built-in **Changelog** viewer right inside the popup footer (`v1.0.0 · Changelog`)

---

## 📸 Screenshots

| Single-Line Arcs & Hover Tooltip | Multi-Line Smooth `C` → `L` Morphing |
|---|---|
| ![Single-line arcs and unified hover tooltip](store-assets/screenshot-1-tooltip.png) | ![Multi-line smooth L-brackets and reset countdowns](store-assets/screenshot-2-multiline.png) |

| 3-Tab Settings Popup & Live Theme Preview |
|---|
| ![3-tab extension popup with Theme selector and Changelog](store-assets/screenshot-3-popup.png) |

---

## 🛠️ Feedback, Issues & Updates

I plan to keep improving and updating this extension! If you run into a bug, notice a Gemini UI change, or have a feature suggestion, please open an issue on GitHub:

👉 **[Report an Issue or Suggest a Feature](https://github.com/apintocr/quota-hud-for-gemini/issues)**

---

## 📦 Install Locally (Load Unpacked)

1. Clone or download this repository.
2. Open `chrome://extensions` in Google Chrome.
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select the project folder.
5. Open `https://gemini.google.com/app` (or click the extension icon in your toolbar).

---

## ✏️ Quick Hand-Editing Guide

All code is plain, human-readable Vanilla JS and CSS—no build step or bundler required:

| What to tweak | File | Where to edit |
|---|---|---|
| Theme colors (Light / Dark / High-Contrast) | `src/shared/themes.css` | `--gq-bar-left` and `--gq-bar-right` CSS variables |
| Arc offset, stroke width, label gap | `src/content/overlay.css` | `--gq-arc-offset-x`, `--gq-stroke-width`, `--gq-label-gap` |
| Default settings & `C` → `L` arc math | `src/shared/config.js` | `DEFAULT_SETTINGS` and `buildArcPath(height, side)` |
| Quota endpoint & fetch cooldown | `src/shared/quota-client.js` | `MIN_FETCH_INTERVAL_MS`, `DEFAULT_STALE_MS`, `parseGraphQlResponse` |
| Prompt overlay DOM & event triggers | `src/content/overlay.js` | `buildOverlayDom()`, `attachOverlayIfReady()`, `refreshQuota()` |
| Popup layout & controls | `src/popup/popup.html` / `.css` / `.js` | Header, live status strip, tabs, and changelog panel |

---

## 🏷️ Versioning & Releases

This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html) (`MAJOR.MINOR.PATCH`). Current release: **v1.0.0** — see [CHANGELOG.md](CHANGELOG.md).

To cut a new release:
1. Bump `"version"` in `manifest.json`.
2. Add the new entry to `src/shared/changelog.js` (shown in the extension popup) and `CHANGELOG.md`.
3. Commit and tag: `git tag -a vX.Y.Z -m "Quota HUD for Gemini vX.Y.Z"`.
4. Rebuild the Store `.zip` (`manifest.json`, `icons/`, `src/`).

---

## 👤 About the Author

**António Pinto** — *I'm just a passionate guy from Portugal creating projects and developing tools that I find useful for me and others.*

---

## ⚖️ License & Privacy

- **License:** Free & open source under the **GNU General Public License v3.0 (GPL-3.0)** — see [LICENSE](LICENSE). Attribution must be preserved, and distributed derivatives must remain open source under GPL-3.0.
- **Privacy:** 100% local-first — see [PRIVACY.md](PRIVACY.md).
- *Disclaimer: Quota HUD for Gemini is an independent, unofficial extension and is not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.*
