# AGENTS.md — Quota HUD for Gemini

Project memory, architecture reference, workflows, and engineering guardrails for AI agents working on **Quota HUD for Gemini** (Manifest V3 Chrome Extension, Userscript edition, and GitHub Pages project site).

---

## 1. Core Principles & Product Priorities

### Performance & Minimal Footprint First
- Keep **minimal RAM and CPU usage** and a tiny bundle size.
- **No `background` service worker**, no background polling timers, no third-party libraries, no frameworks, and no external fonts/CDNs.
- Refresh quota strictly on demand (page load, after prompt completion, tab focus, or popup open) with a 15s minimum fetch interval and 60s stale cache TTL.

### Privacy & Security (Chrome Web Store Compliance)
- Minimal permissions only: `"storage"` and host permission `"https://gemini.google.com/*"`.
- **100% Trusted Types compliant:** Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `eval`. Always construct DOM/SVG nodes via `document.createElement`, `document.createElementNS`, and `textContent`.
- All data stays local (`chrome.storage.local` / optional `chrome.storage.sync`). Never transmit user data or quota info off-device.
- **Zero private data in repo or git history:** Never commit personal emails, real account screenshots, or local filesystem paths. Keep repo-local git author email set to `apintocr@users.noreply.github.com`, and use placeholder accounts (`alex@example.com`, `work@example.com`) in demos and screenshots.

### Human-Readable Code & Single Source of Truth
- Pure, clean Vanilla JS (`IIFE` modules attaching to `globalThis`) and plain CSS. No bundler or minifier required for the Chrome extension.
- **Zero code duplication:** The Chrome extension (`src/`), Userscript (`userscript/` + `src/`), and Website Interactive Demo (`docs/` + `src/`) all share the exact same core UI, theme, and quota logic.
- Preserve existing comments and keep functions small and readable.

### Copy, Branding & Store Guidelines
- **Live Chrome Web Store Listing:** Approved and live at `https://chromewebstore.google.com/detail/quota-hud-for-gemini/occnigndainjgdeceeolfginneecllkj`. Always include Chrome Web Store–compatible UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`) on outbound store links from `README.md`, GitHub Pages, and GitHub Releases.
- **Plain, Honest Copy:**
  - Write simple, scannable English for everyday users (e.g., *"Left bar = your 5-hour limit. Right bar = your weekly limit. Directly on the typing box."*). Avoid technical jargon where plain words work, and avoid ambiguous repetition (e.g., using "left and right" for two different meanings).
  - Never claim `"0 MB idle RAM"` or `"zero RAM"`; state `"minimal RAM and CPU usage"`.
  - Do **not** highlight multi-line / long-message bar reshaping as a marketing feature (it remains an automatic visual polish detail, not a promoted feature).
  - Use the transparent geometric lozenge icon (`icons/icon*.png`), not Google/Gemini trademarked logos.
- **Visual Assets:**
  - Keep all screenshots and promo graphics **cohesively branded** with large, sharp, high-contrast typography (avoid tiny unreadable text or unbranded raw captures).
  - Store screenshots (`store-assets/`): exact `1280×800` (plus `440×280` and `1400×560` promo tiles), opaque 24-bit RGB (`Format24bppRgb`, no alpha channel).
  - Web/GitHub screenshots (`docs/assets/`): higher-resolution `1600×1000` / `1600×840` variants.
- **Distribution & CTA Hierarchy:**
  - Primary CTA: **Install on Chrome Web Store** (with Chrome icon, linking directly to the Store with UTM params).
  - Secondary CTA (smaller, below): **Userscript (Tampermonkey)** — clearly distinct from the Chrome Web Store extension, cross-browser (Chrome, Firefox, Edge, Safari, Brave), auto-updating from GitHub Pages.
  - Tertiary CTA (smaller, below): **`↓ Manual Install`** linking to the manual unpacked-extension steps.
  - Website navigation: subtly highlight **User Guide** in the top nav; keep **Privacy Policy** and **GPL-3.0 License** in the footer.

---

## 2. Architecture & File Map

### Chrome Extension (Core)
- `manifest.json`: MV3 manifest (source of truth for `version`, `name`, and `content_scripts` load order).
- `icons/`: Transparent geometric lozenge icons (`icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`).
- `src/shared/themes.css`: Shared CSS variables for `auto` / `light` / `dark` appearance, 4 color themes (`classic`, `emerald-violet`, `cyan-rose`, `monochrome`), and `high-contrast`.
- `src/shared/config.js` (`GQConfig`):
  - Settings load/save (`chrome.storage.sync` with `chrome.storage.local` fallback), per-account state cache, and countdown formatting.
  - `hasChromeStorage()`, `storageGet()`, and `storageSet()` must stay wrapped in `try/catch` checking `chrome.runtime?.id` and consuming `chrome.runtime.lastError` to prevent `Extension context invalidated` errors on reload.
  - `buildArcPath(height, side)`: Constant-length (`91.11px`, `R = 29`) SVG path morphing smoothly from a `64px` semicircle (`C`) into a bottom-anchored rounded `L` with a `TUCK_RADIUS = 12` top curve as the prompt box grows.
- `src/shared/quota-client.js` (`GQClient`):
  - Fetches per-slot (`/u/0`, `/u/1`, ...) quota via `GEMINI_WEB_GRAPHQL` `executeQuery` fast path, with automatic fallback to `/usage?pli=1` hydration/SSR HTML parsing.
  - Deduplicates in-flight requests per slot (`inFlightBySlot`).
- `src/shared/changelog.js` (`GQChangelog`): Structured release notes (`entries` with `changes` arrays) rendered inside the extension popup and userscript settings modal. Keep in sync with `CHANGELOG.md` and `manifest.json`.
- `src/content/overlay.js` & `overlay.css`: Injects the dual-arc HUD onto `.text-input-field.simplified-input-area`, tracks height changes via `ResizeObserver` and SPA route changes via `MutationObserver`, keeps outside percentage labels pinned at single-line height, and renders the unified hover/focus tooltip.
- `src/popup/popup.html`, `popup.css`, `popup.js`: 3-tab settings popup (`General`, `Theme`, `Advanced`) + `vX.Y.Z · Changelog` view.

### Userscript Edition
- `userscript/gm-adapter.js`, `modal.css`, `settings-modal.js` + `.github/scripts/build-userscript.mjs`:
  - Compiles `src/shared/*`, `src/content/*`, and `userscript/*` into a single auto-updating `quota-hud-for-gemini.user.js` (`@updateURL` / `@downloadURL` pointing to GitHub Pages).
  - Settings open via the userscript manager menu (`⚙ Quota HUD Settings`). Note: `GQChangelog` exposes `.entries` and `.changes`.
  - Local build output under `dist/` is gitignored.

### Website, Docs & Exact Live Demo
- `docs/index.html`, `docs/style.css`, `docs/demo.js`: Landing page with an embedded **exact-extension interactive demo** (`#demo`).
- `docs/guide.md`, `docs/privacy.md`, `docs/license.md`: Markdown documentation readable directly on GitHub and compiled into styled HTML (`guide.html`, `privacy.html`, `license.html`) by `.github/scripts/build-pages.mjs`.
- `.github/scripts/build-pages.mjs`:
  - Copies the real `src/shared/*`, `src/content/*`, `src/popup/*`, and `icons/*` into `_site/demo-ext/` bridged by `demo-shim.js` (`localStorage` + `postMessage` relay) so the website demo matches the extension 1:1.
  - **Demo CSS guardrails:**
    - Rewrites `@media (max-width: 760px)` to `@media (max-width: 300px)` in the demo copy of `overlay.css` so outside percentage labels and inline reset timers remain visible inside the compact `#demo-stage-frame`.
    - Keeps `.demo-popup-iframe` at `width: 362px` (`360px` inner popup + `2px` border) with `overflow: hidden` and `ResizeObserver` height syncing (`gq-demo-popup-height`) so neither iframe ever displays vertical or horizontal scrollbars.
    - Refreshes expired simulated `resetsAtMs` timestamps on load so returning visitors always see live countdowns.
    - Bump `?v=N` query strings on `demo-ext/` iframe `src` and `demo.js` in `docs/index.html` after structural demo updates to avoid stale browser caches.

### Store Listing & Repository Docs
- `README.md`: Project overview, badges, UTM CTAs, TOC, install guides, screenshots, and release guide.
  - **GitHub Anchor Guardrail:** Always place explicit lowercase ASCII `<a id="..."></a>` anchors above emoji-prefixed headings (`#install`, `#install-userscript`, `#install-manual`, etc.) and target those IDs from the TOC and CTA buttons — never rely on GitHub's auto-generated emoji slugs (which break on leading `-` and `%EF%B8%8F`).
- `store-assets/`: Chrome Web Store opaque 24-bit RGB PNGs and `CHROME_WEB_STORE_LISTING.md`. **Never** include `store-assets/` in the extension `.zip`.

---

## 3. Automated Workflows (GitHub Actions)

### GitHub Pages (`.github/workflows/pages.yml`)
- Runs on every push to `main` (and `workflow_dispatch`).
- **Two-job pipeline (`build` → `deploy` with `needs: build`):** Prevents `actions/deploy-pages@v4` artifact race conditions.
- **No `paths:` filter on `push`:** Do not add `paths:` filters back — GitHub Actions silently skips path-filtered push workflows on orphan/force pushes.
- Builds `_site/` via `build-pages.mjs` AND builds `_site/quota-hud-for-gemini.user.js` via `build-userscript.mjs` so the live userscript auto-updates cleanly.

### Unified Releases (`.github/workflows/release.yml`)
- Triggered on `release-*` (full GitHub Release) or `beta-*` (GitHub Pre-release) tags, plus `workflow_dispatch` for artifact-only validation.
- **Single unified release per version:** Packages and attaches **both** `quota-hud-for-gemini-vX.Y.Z.zip` (extension) and `quota-hud-for-gemini.user.js` (userscript) to the same GitHub Release, with Chrome Web Store UTM links in the release notes. Do not create separate `userscript-*` tags.
- Only cut/push `release-*` or `beta-*` tags when explicitly requested by the user.

---

## 4. Verification & Release Checklist

1. **Before committing code or docs changes:**
   - Syntax-check modified JS files: `node --check` across `src/**/*.js`, `userscript/**/*.js`, `docs/demo.js`, and `.github/scripts/*.mjs`.
   - Confirm Trusted Types & privacy compliance: zero `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`eval`, zero remote URLs outside `https://gemini.google.com` in extension code, and zero private emails or local paths in tracked files.
   - Verify Chrome Web Store PNGs (if edited) remain 24-bit opaque RGB (`Format24bppRgb`, no alpha) at exact dimensions.
   - If `docs/` or `build-pages.mjs` changed: run `node .github/scripts/build-pages.mjs` and `node .github/scripts/build-userscript.mjs` into a scratch directory, serve locally with `Cache-Control: no-store`, and verify in a real browser that all 4 General toggles (`Curved usage bars`, `Outside percentage labels`, `Show reset times on UI`, `Show active account badge`), sliders, tabs, hover tooltip, and light/dark modes work with **0 console errors** and **0 scrollbars**.
2. **After pushing to `main`:**
   - Confirm `Deploy GitHub Pages` finishes with `status: completed` and `conclusion: success`.
   - If `README.md` anchors changed, verify every internal `#anchor` matches a rendered `id="user-content-..."` on GitHub.
3. **When cutting a release (only on explicit user request):**
   - Extension `.zip` must contain **only** `manifest.json`, `icons/`, and `src/` with forward-slash entry paths (`*.zip` is gitignored locally).
   - Update `version` in `manifest.json`, `CHANGELOG.md`, `src/shared/changelog.js`, and `store-assets/CHROME_WEB_STORE_LISTING.md`.
   - Commit with `apintocr@users.noreply.github.com`, tag `release-X.Y.Z` (or `beta-X.Y.Z`), push branch + tag, and verify `.github/workflows/release.yml` attaches both `.zip` and `.user.js`.
