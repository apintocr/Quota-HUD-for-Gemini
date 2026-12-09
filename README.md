<div align="center">

<img src="store-assets/marquee-promo-1400x560.png" alt="Quota HUD for Gemini Banner" width="100%" />

# Quota HUD for Gemini

**Glanceable 5-hour & weekly usage quota arcs integrated directly onto the Gemini web prompt bar.**

[![Version](https://img.shields.io/badge/version-1.0.0-4285F4?style=flat-square)](CHANGELOG.md)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-v1.0.0%20Under%20Review-F59E0B?style=flat-square)](#chrome-web-store-status)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-F59E0B?style=flat-square)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-34D399?style=flat-square)](manifest.json)
[![Minimal RAM & CPU](https://img.shields.io/badge/RAM%20%26%20CPU-minimal-22D3EE?style=flat-square)](#why-i-built-this)
[![100% Local](https://img.shields.io/badge/privacy-100%25%20local-A78BFA?style=flat-square)](PRIVACY.md)

<p>
  <a href="#chrome-web-store-status"><img src="https://img.shields.io/badge/Install%20on%20Chrome%20Web%20Store-Under%20Review-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Install on Chrome Web Store" /></a>
  <a href="#install-without-chrome-web-store"><img src="https://img.shields.io/badge/Install%20Without%20Store-Manual%20ZIP%20Guide-22D3EE?style=for-the-badge" alt="Install Without Chrome Web Store" /></a>
  <a href="https://apintocr.github.io/quota-hud-for-gemini/"><img src="https://img.shields.io/badge/Project%20Website-GitHub%20Pages-0EA5E9?style=for-the-badge" alt="Project Website" /></a>
  <a href="https://github.com/apintocr/quota-hud-for-gemini/releases"><img src="https://img.shields.io/badge/Releases%20%26%20Beta-Download%20ZIP-34D399?style=for-the-badge" alt="GitHub Releases" /></a>
</p>

</div>

---

## 📑 Table of Contents

- [📥 Install (Chrome Web Store & Manual)](#-install)
- [✨ Why I Built This](#-why-i-built-this)
- [🚀 Key Features](#-key-features)
- [📸 Screenshots](#-screenshots)
- [🛠️ Feedback, Issues & Updates](#️-feedback-issues--updates)
- [✏️ Quick Hand-Editing Guide](#️-quick-hand-editing-guide)
- [🏷️ Versioning & Releases](#️-versioning--releases)
- [⚖️ License & Privacy](#️-license--privacy)

---

## 📥 Install

### 🌐 Chrome Web Store Status

> **⏳ v1.0.0 is currently under review on the Chrome Web Store.**
> Once approved, the direct Chrome Web Store install link will be added right here. In the meantime, you can install **v1.0.0** (or the `beta-1.0.0` pre-release) in under 30 seconds using the manual steps below.

### 📦 Install Without Chrome Web Store

1. Download the latest `quota-hud-for-gemini-v1.0.0.zip` (or beta ZIP) from **[GitHub Releases](https://github.com/apintocr/quota-hud-for-gemini/releases)** — or clone/download this repository.
2. Unzip the downloaded archive to a permanent folder on your computer.
3. Open `chrome://extensions` in Google Chrome.
4. Enable **Developer mode** (toggle in the top-right corner).
5. Click **Load unpacked** and select the extracted folder (the one containing `manifest.json`), then open `https://gemini.google.com/app`.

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

GitHub Releases are automated via [`.github/workflows/release.yml`](.github/workflows/release.yml) and only trigger on explicit release or beta tags:
- `release-X.Y.Z`: Full release (aligned with Chrome Web Store releases) — publishes `quota-hud-for-gemini-vX.Y.Z.zip`.
- `beta-X.Y.Z`: GitHub Pre-release (available here for manual install before Chrome Web Store approval) — publishes `quota-hud-for-gemini-vX.Y.Z-beta.zip`.

To cut a new release or beta:
1. Bump `"version"` in `manifest.json`.
2. Add the new entry to `src/shared/changelog.js` (shown in the extension popup) and `CHANGELOG.md`.
3. Commit and push a tag: `git tag -a release-X.Y.Z -m "Release vX.Y.Z"` (or `beta-X.Y.Z`), then `git push origin main --tags`.

---

## 👤 About the Author

**António Pinto** — *I'm just a passionate guy from Portugal creating projects and developing tools that I find useful for me and others.*

---

## ⚖️ License & Privacy

- **License:** Free & open source under the **GNU General Public License v3.0 (GPL-3.0)** — see [LICENSE](LICENSE). Attribution must be preserved, and distributed derivatives must remain open source under GPL-3.0.
- **Privacy:** 100% local-first — see [PRIVACY.md](PRIVACY.md).
- *Disclaimer: Quota HUD for Gemini is an independent, unofficial extension and is not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.*
