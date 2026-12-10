# Changelog — Quota HUD for Gemini

All notable changes to **Quota HUD for Gemini** are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) (`MAJOR.MINOR.PATCH`).

## [1.0.1] - 2026-12-09

### Documentation
- Added beginner-friendly, illustrated end-user documentation on GitHub Pages ([`docs/guide.html`](docs/guide.html)).
- Added dedicated GitHub Pages views for the Privacy Policy ([`docs/privacy.html`](docs/privacy.html)) and GNU GPL-3.0 License ([`docs/license.html`](docs/license.html)).
- Updated navigation and links across [`docs/index.html`](docs/index.html) and [`README.md`](README.md).

## [1.0.0] - 2026-12-09

### Added
- Dual curved **5-hour** (left) and **Weekly** (right) usage quota arcs on `gemini.google.com` with constant-length (`91.11px`) `C` → `L` morphing and smooth top curve on multi-line prompts.
- Unified hover/focus tooltip displaying both usage windows and live reset countdowns, plus outside percentage labels anchored at single-line height.
- 3-tab extension popup (**General**, **Theme**, **Advanced**) with live quota status strip, mini bar preview, and instant storage sync.
- 4 auto-adapting color themes (**Classic**, **Forest**, **Coral**, **Mono**), **Auto / Light / Dark** appearance, **High Contrast** mode, **Remaining / Used** display toggle, and multi-account support (`/u/0`, `/u/1`, ...).
- Zero background service worker (minimal RAM and CPU usage), Trusted Types compliance (`zero innerHTML`), and `GEMINI_WEB_GRAPHQL` `executeQuery` fast path with `/usage` fallback.
- Transparent geometric lozenge icons (`16px`–`128px`) and local-first privacy policy (`PRIVACY.md`).
