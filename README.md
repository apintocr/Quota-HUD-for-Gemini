<div align="center">

<img src="docs/assets/promo-1-major-features-web.png" alt="Quota HUD for Gemini Banner" width="100%" />

# Quota HUD for Gemini

**See your remaining Google Gemini usage directly on the typing box.** Left bar = your 5-hour limit. Right bar = your weekly limit.

[![Version](https://img.shields.io/badge/version-1.0.0-4285F4?style=flat-square)](CHANGELOG.md)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Available-10B981?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/quota-hud-for-gemini/occnigndainjgdeceeolfginneecllkj?utm_source=github&utm_medium=readme&utm_campaign=badge)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-F59E0B?style=flat-square)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-34D399?style=flat-square)](manifest.json)
[![Minimal RAM & CPU](https://img.shields.io/badge/RAM%20%26%20CPU-minimal-22D3EE?style=flat-square)](#why-i-built-this)
[![100% Local](https://img.shields.io/badge/privacy-100%25%20local-A78BFA?style=flat-square)](PRIVACY.md)

<p>
  <a href="https://chromewebstore.google.com/detail/quota-hud-for-gemini/occnigndainjgdeceeolfginneecllkj?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=install_cta"><img src="https://img.shields.io/badge/Install-Chrome%20Web%20Store-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Install on Chrome Web Store" /></a>
</p>
<p>
  <a href="#install-userscript"><img src="https://img.shields.io/badge/Userscript-Tampermonkey-10B981?style=flat-square&logo=tampermonkey&logoColor=white" alt="Userscript (Tampermonkey)" /></a>
</p>
<p>
  <a href="#install-manual"><img src="https://img.shields.io/badge/%E2%86%93%20Manual%20Install-Load%20Unpacked-334155?style=flat-square" alt="Manual Install" /></a>
</p>
<p>
  <a href="https://github.com/apintocr/Quota-HUD-for-Gemini/releases">See the full Releases &amp; beta versions</a> &middot; <a href="https://apintocr.github.io/Quota-HUD-for-Gemini/">Project Website</a> &middot; <a href="https://apintocr.github.io/Quota-HUD-for-Gemini/guide.html">User Guide</a>
</p>

</div>

---

## 📑 Table of Contents

- [📥 Install (Chrome Web Store, Userscript & Manual)](#install)
- [✨ Why I Built This](#why-i-built-this)
- [🚀 Key Features](#key-features)
- [📸 Screenshots & Feature Highlights](#screenshots)
- [🛠️ Feedback, Issues & Updates](#feedback-issues-updates)
- [🏷️ Versioning & Releases](#versioning-releases)
- [👤 About the Author](#about-the-author)
- [⚖️ License & Privacy](#license-privacy)

---

<a id="install"></a>
## 📥 Install

### 🌐 Chrome Web Store (Official Extension)

- **1-Click Install:** **[Install Quota HUD for Gemini on Chrome Web Store](https://chromewebstore.google.com/detail/quota-hud-for-gemini/occnigndainjgdeceeolfginneecllkj?utm_source=github&utm_medium=readme&utm_campaign=install_section)** *(supports automatic updates in Google Chrome, Edge, and Brave)*.

<a id="install-userscript"></a>
### 🐒 Install as Userscript (Tampermonkey / Violentmonkey)

*Separate from the Chrome Web Store extension—works on **Chrome, Firefox, Edge, Safari, and Brave**.*

1. Install a userscript manager such as **[Tampermonkey](https://www.tampermonkey.net/)** or **[Violentmonkey](https://violentmonkey.github.io/)**.
2. Click to install in 1 click: **[`quota-hud-for-gemini.user.js`](https://apintocr.github.io/Quota-HUD-for-Gemini/quota-hud-for-gemini.user.js)** (auto-updates from GitHub Pages whenever a new version is released).
3. Open `https://gemini.google.com/app`. To change themes or toggles, click your Userscript manager icon → **⚙ Quota HUD Settings**.

<a id="install-manual"></a>
### 📦 Install Without Chrome Web Store (Manual Extension)

1. Download the latest `quota-hud-for-gemini-v1.0.0.zip` from **[GitHub Releases](https://github.com/apintocr/Quota-HUD-for-Gemini/releases)** — or clone/download this repository.
2. Unzip the downloaded archive to a permanent folder on your computer.
3. Open `chrome://extensions` in Google Chrome.
4. Enable **Developer mode** (toggle in the top-right corner).
5. Click **Load unpacked** and select the extracted folder (the one containing `manifest.json`), then open `https://gemini.google.com/app`.

---

<a id="why-i-built-this"></a>
## ✨ Why I Built This

I built **Quota HUD for Gemini** because every other tracker I tried either looked clunky or added too much clutter on top of Gemini's clean chat screen—and not all of them kept your data private.

I wanted something that blends right into `gemini.google.com`, stays out of your way, and puts **speed and privacy first**:

- **Light on Your Computer:** Runs only when you open Gemini—no background timers, no extra libraries, and minimal RAM and CPU usage.
- **100% Local & Private:** Talks only to your open `gemini.google.com` tab. Zero external servers, zero analytics, zero tracking.
- **Clean & Subtle:** Just two thin curved bars hugging the left and right edges of the *"Ask Gemini"* typing box.

> Proudly **designed by António Pinto**, **prototyped on Google Stitch**, and **coded with Antigravity**.

---

<a id="key-features"></a>
## 🚀 Key Features

- **🔵 5-Hour & 🟠 Weekly Bars:** Left bar tracks your 5-hour limit; right bar tracks your weekly limit—no more leaving your chat to check if you're about to run out.
- **👥 Multi-Account Ready:** Automatically keeps `/u/0`, `/u/1`, and other Google accounts separate—or lock one in Advanced settings.
- **💬 Hover for Reset Times:** Point your mouse over either bar to see both usage numbers and exact reset countdowns (`Resets in 2h 14m` / `Resets in 3d 11h`).
- **🎨 Easy Settings Popup (`General` / `Theme` / `Advanced`):**
  - Show or hide the curved bars, percentage numbers, inline reset times, and active account badge
  - Change text size (`10px` / `12px` / `14px`)
  - **Auto** (matches Gemini's Light/Dark mode), **Light**, or **Dark** look
  - **4 color themes** (**Classic**, **Forest**, **Coral**, **Mono**) + **High Contrast** mode
  - Switch between **Remaining %** (how much is left) and **Used %** (how much you spent)
  - Separate tracking for multiple Google accounts (`/u/0`, `/u/1`, ...) and optional Chrome settings sync
  - Built-in **Changelog** viewer at the bottom of the popup (`v1.0.0 · Changelog`)

---

<a id="screenshots"></a>
## 📸 Screenshots & Feature Highlights

| Hover Tooltip & Quota Bars | All 3 Settings Tabs (General, Theme & Advanced) |
|---|---|
| ![Close-up curved bars and hover tooltip](docs/assets/screenshot-1-tooltip.png) | ![All 3 settings tabs: General, Theme, and Advanced](docs/assets/screenshot-3-popup.png) |

| Major Features Overview | 4 Auto-Adapting Color Themes |
|---|---|
| ![Major features overview](docs/assets/promo-1-major-features-web.png) | ![4 color themes: Classic, Forest, Coral, and Mono](docs/assets/promo-2-themes-customization-web.png) |

| Privacy & Performance First |
|---|
| ![100% local privacy and minimal RAM/CPU usage](docs/assets/promo-3-privacy-performance-web.png) |

---

<a id="feedback-issues-updates"></a>
## 🛠️ Feedback, Issues & Updates

I plan to keep improving and updating this extension! If you run into a bug, notice a Gemini UI change, or have a feature suggestion, please open an issue on GitHub:

👉 **[Report an Issue or Suggest a Feature](https://github.com/apintocr/Quota-HUD-for-Gemini/issues)**

---

<a id="versioning-releases"></a>
## 🏷️ Versioning & Releases

This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html) (`MAJOR.MINOR.PATCH`). Current release: **v1.0.0** — see [CHANGELOG.md](CHANGELOG.md).

GitHub Releases are automated via [`.github/workflows/release.yml`](.github/workflows/release.yml) and attach **both** the Chrome Extension `.zip` and the `quota-hud-for-gemini.user.js` Userscript to the same release:
- `release-X.Y.Z`: Full release — publishes `quota-hud-for-gemini-vX.Y.Z.zip` and `quota-hud-for-gemini.user.js` together.
- `beta-X.Y.Z`: GitHub Pre-release — publishes `quota-hud-for-gemini-vX.Y.Z-beta.zip` and `quota-hud-for-gemini.user.js` for early testing.

To cut a new release or beta:
1. Bump `"version"` in `manifest.json`.
2. Add the new entry to `src/shared/changelog.js` (shown in the extension popup) and `CHANGELOG.md`.
3. Commit and push a tag: `git tag -a release-X.Y.Z -m "Release vX.Y.Z"` (or `beta-X.Y.Z`), then `git push origin main --tags`.

---

<a id="about-the-author"></a>
## 👤 About the Author

**António Pinto** — *I'm just a passionate guy from Portugal creating projects and developing tools that I find useful for me and others.*

---

<a id="license-privacy"></a>
## ⚖️ License & Privacy

- **License:** Free & open source under the **GNU General Public License v3.0 (GPL-3.0)** — see [LICENSE](LICENSE). Attribution must be preserved, and distributed derivatives must remain open source under GPL-3.0.
- **Privacy:** 100% local-first — see [PRIVACY.md](PRIVACY.md).
- *Disclaimer: Quota HUD for Gemini is an independent, unofficial extension and is not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.*
