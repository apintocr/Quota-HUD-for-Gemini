# AGENTS.md — Quota HUD for Gemini

Project memory and engineering guardrails for AI agents working on **Quota HUD for Gemini** (Manifest V3 Chrome Extension).

## 1. Core Principles & Non-Negotiables
- **Performance & Footprint First:**
  - Keep **minimal RAM and CPU usage** and minimal bundle size.
  - **No `background` service worker**, no background polling timers, no third-party libraries, no frameworks, and no external fonts/CDNs.
  - Refresh quota strictly on demand (page load, after prompt completion, tab focus, or popup open) with a 15s minimum fetch interval and 60s stale cache TTL.
- **Privacy & Security (Chrome Web Store Compliance):**
  - Minimal permissions only: `"storage"` and host permission `"https://gemini.google.com/*"`.
  - **100% Trusted Types compliant:** Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `eval`. Always construct DOM/SVG nodes via `document.createElement`, `document.createElementNS`, and `textContent`.
  - All data stays local (`chrome.storage.local` / optional `chrome.storage.sync`). Never transmit user data or quota info off-device.
- **Human-Readable Code:**
  - Pure, clean Vanilla JS (`IIFE` modules attaching to `globalThis`) and plain CSS. No build step or minifier required.
  - Preserve existing comments and keep functions small and readable.
- **Honest Copy & Trademarks:**
  - Never claim `"0 MB idle RAM"` or `"zero RAM"`; state `"minimal RAM and CPU usage"`.
  - Use the transparent geometric lozenge icon (`icons/icon*.png`), not Google/Gemini trademarked logos.

## 2. Architecture & File Map
- `manifest.json`: MV3 manifest (source of truth for `version`, `name`, and `content_scripts` load order).
- `src/shared/themes.css`: Shared CSS variables for `auto` / `light` / `dark` appearance, 4 color themes (`classic`, `emerald-violet`, `cyan-rose`, `monochrome`), and `high-contrast`.
- `src/shared/config.js` (`GQConfig`):
  - Settings load/save (`chrome.storage.sync` with `chrome.storage.local` fallback), per-account state cache, and countdown formatting.
  - `hasChromeStorage()`, `storageGet()`, and `storageSet()` must stay wrapped in `try/catch` checking `chrome.runtime?.id` and consuming `chrome.runtime.lastError` to prevent `Extension context invalidated` errors on reload.
  - `buildArcPath(height, side)`: Constant-length (`91.11px`, `R = 29`) SVG path morphing from a `64px` semicircle (`C`) into a bottom-anchored rounded `L` with a smooth `TUCK_RADIUS = 12` top curve as the prompt box grows.
- `src/shared/quota-client.js` (`GQClient`):
  - Fetches per-slot (`/u/0`, `/u/1`, ...) quota via `GEMINI_WEB_GRAPHQL` `executeQuery` fast path, with automatic fallback to `/usage?pli=1` hydration/SSR HTML parsing.
  - Deduplicates in-flight requests per slot (`inFlightBySlot`).
- `src/shared/changelog.js` (`GQChangelog`): Structured release notes shown in the popup's changelog modal. Keep in sync with `CHANGELOG.md` and `manifest.json`.
- `src/content/overlay.js` & `overlay.css`: Injects the dual-arc HUD onto `.text-input-field.simplified-input-area`, tracks height changes via `ResizeObserver` and SPA route changes via `MutationObserver`, anchors outside percentage labels to the bottom-left/right so they stay in the same vertical position in multi-line mode, and renders the unified hover/focus tooltip.
- `src/popup/popup.html`, `popup.css`, `popup.js`: 3-tab settings popup (`General`, `Theme`, `Advanced`) + `vX.Y.Z · Changelog` modal.
- `store-assets/`: Chrome Web Store opaque 24-bit RGB PNGs (`1280×800` screenshots, `440×280` & `1400×560` promo tiles) and `CHROME_WEB_STORE_LISTING.md`. **Never** include `store-assets/` in the extension `.zip`.
- `docs/` & `.github/workflows/pages.yml`: Static GitHub Pages project website (pure HTML/CSS + Markdown docs compiled via `.github/scripts/build-pages.mjs`) and auto-built userscript (`quota-hud-for-gemini.user.js`) deployed automatically from `main`.
- `userscript/` & `.github/scripts/build-userscript.mjs`: Modular Tampermonkey/Violentmonkey glue (`gm-adapter.js`, `modal.css`, `settings-modal.js`) compiled with `src/shared/*` and `src/content/*` into a single auto-updating `quota-hud-for-gemini.user.js` (with `dist/` gitignored).
- `.github/workflows/release.yml`: GitHub Actions workflow triggered on `release-*` (full release) or `beta-*` (pre-release) tags — plus `workflow_dispatch` for artifact-only validation — attaching **both** the Chrome Extension `.zip` and `quota-hud-for-gemini.user.js` to the same GitHub Release.

## 3. Verification & Release Workflow
1. **Before committing code changes:**
   - Syntax-check every JS file: `node --check <file>` across `src/**/*.js`.
   - Verify no `innerHTML` / `outerHTML` / remote URLs (outside `https://gemini.google.com`) were introduced.
   - Verify Chrome Web Store PNGs (if edited) remain 24-bit opaque RGB (`Format24bppRgb`, no alpha) at exact dimensions.
2. **Release packaging:**
   - The extension package `.zip` must contain **only** `manifest.json`, `icons/`, and `src/` with forward-slash entry paths (`*.zip` is gitignored locally).
   - Update `version` in `manifest.json`, `CHANGELOG.md`, `src/shared/changelog.js`, and `store-assets/CHROME_WEB_STORE_LISTING.md`.
   - Commit, tag `release-X.Y.Z` (or `beta-X.Y.Z`), and push both branch and tag to trigger `.github/workflows/release.yml` on GitHub.
