import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs');
const OUT_DIR = path.resolve(ROOT, process.argv[2] || '_site');
const REPO_URL = 'https://github.com/apintocr/Quota-HUD-for-Gemini';

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function rewriteHref(href) {
  if (/^(https?:|mailto:|#)/i.test(href)) return href;
  return href.replace(/\.md(#.*)?$/i, '.html$1');
}

function renderInline(raw) {
  const codeSpans = [];
  let text = raw.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  text = escapeHtml(text);

  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const cleanUrl = rewriteHref(url.trim());
    const external = /^https?:/i.test(cleanUrl) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${escapeHtml(cleanUrl)}"${external}>${label}</a>`;
  });

  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)]);
  return text;
}

function parseMarkdown(mdText) {
  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  let title = 'Quota HUD for Gemini';
  let leadHtml = '';
  let foundH1 = false;
  let collectingLead = false;

  const sections = [];
  let currentSection = null;
  let paragraphLines = [];
  let listType = null;
  let listItems = [];
  let quoteLines = [];

  const targetList = () => (currentSection ? currentSection.blocks : []);

  function flushParagraph() {
    if (!paragraphLines.length) return;
    const html = `<p>${renderInline(paragraphLines.join(' '))}</p>`;
    if (collectingLead && !leadHtml) {
      leadHtml = html;
      collectingLead = false;
    } else {
      targetList().push(html);
    }
    paragraphLines = [];
  }

  function flushList() {
    if (!listItems.length) return;
    const tag = listType;
    const cls = tag === 'ol' ? ' class="steps"' : ' class="callout-list"';
    const itemsHtml = listItems.map((item) => `<li>${renderInline(item)}</li>`).join('\n');
    targetList().push(`<${tag}${cls}>\n${itemsHtml}\n</${tag}>`);
    listType = null;
    listItems = [];
  }

  function flushQuote() {
    if (!quoteLines.length) return;
    targetList().push(`<div class="tip-box">${renderInline(quoteLines.join(' '))}</div>`);
    quoteLines = [];
  }

  function flushAll() {
    flushParagraph();
    flushList();
    flushQuote();
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      flushAll();
      continue;
    }

    const h1Match = line.match(/^#\s+(.+)$/);
    if (h1Match && !foundH1) {
      flushAll();
      title = h1Match[1].trim();
      foundH1 = true;
      collectingLead = true;
      continue;
    }

    const h2Match = line.match(/^##\s+(.+)$/);
    if (h2Match) {
      flushAll();
      collectingLead = false;
      const heading = h2Match[1].trim();
      currentSection = {
        id: slugify(heading),
        heading,
        blocks: []
      };
      sections.push(currentSection);
      continue;
    }

    const h3Match = line.match(/^###\s+(.+)$/);
    if (h3Match) {
      flushAll();
      collectingLead = false;
      targetList().push(`<h3>${renderInline(h3Match[1].trim())}</h3>`);
      continue;
    }

    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushAll();
      collectingLead = false;
      const alt = escapeHtml(imgMatch[1].trim());
      const src = escapeHtml(imgMatch[2].trim());
      targetList().push(
        `<figure class="shot-inline">\n` +
        `  <img src="${src}" alt="${alt}" loading="lazy" />\n` +
        (alt ? `  <figcaption>${alt}</figcaption>\n` : '') +
        `</figure>`
      );
      continue;
    }

    const quoteMatch = line.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      flushList();
      collectingLead = false;
      quoteLines.push(quoteMatch[1].trim());
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      flushQuote();
      collectingLead = false;
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1].trim());
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      flushQuote();
      collectingLead = false;
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(olMatch[1].trim());
      continue;
    }

    if (listType) flushList();
    if (quoteLines.length) flushQuote();
    paragraphLines.push(line.trim());
  }

  flushAll();

  if (sections.length === 0) {
    sections.push({ id: 'overview', heading: '', blocks: [] });
  }

  return { title, leadHtml, sections };
}

function buildPageHtml(opts) {
  const {
    pageTitle,
    pillText,
    mdFileName,
    extraHtml = '',
    showToc = false,
    isGuide = false
  } = opts;

  const mdRaw = fs.readFileSync(path.join(DOCS_DIR, mdFileName), 'utf8');
  const { title, leadHtml, sections } = parseMarkdown(mdRaw);

  const tocHtml = showToc && sections.length > 1
    ? `<nav class="doc-toc" aria-label="Page sections">\n${sections
        .map((s) => `  <a href="#${s.id}">${escapeHtml(s.heading)}</a>`)
        .join('\n')}\n</nav>`
    : '';

  const sectionsHtml = sections
    .map((sec) => {
      const headingHtml = sec.heading ? `<h2>${renderInline(sec.heading)}</h2>\n` : '';
      return (
        `<section id="${sec.id}" class="container doc-section">\n` +
        `  <div class="doc-card">\n` +
        `    ${headingHtml}${sec.blocks.join('\n    ')}\n` +
        `  </div>\n` +
        `</section>`
      );
    })
    .join('\n\n');

  const guideClass = isGuide ? 'nav-guide active keep-mobile' : 'nav-guide keep-mobile';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)} — Quota HUD for Gemini</title>
  <link rel="icon" type="image/png" href="assets/icon128.png" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="nav-wrap">
    <nav class="nav container">
      <a class="brand" href="index.html">
        <img src="assets/icon128.png" alt="Quota HUD for Gemini logo" width="28" height="28" />
        <span>Quota HUD for Gemini</span>
      </a>
      <div class="nav-links">
        <a href="index.html">Home</a>
        <a class="${guideClass}" href="guide.html">User Guide</a>
        <a class="nav-gh" href="${REPO_URL}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
  </header>

  <main>
    <section class="page-hero container">
      <div class="status-pill">
        <span class="dot"></span>
        <span>${escapeHtml(pillText)}</span>
      </div>
      <h1>${escapeHtml(title)}</h1>
      ${leadHtml ? `<div class="hero-sub">${leadHtml}</div>` : ''}
      ${tocHtml}
    </section>

    ${sectionsHtml}
    ${extraHtml}
  </main>

  <footer class="footer container">
    <p>
      Proudly designed by <strong>António Pinto</strong>, prototyped on <strong>Google Stitch</strong>, and coded with <strong>Antigravity</strong>.
    </p>
    <p class="footer-links">
      <a href="index.html">Home</a>
      &middot;
      <a href="guide.html">User Guide</a>
      &middot;
      <a href="privacy.html">Privacy Policy</a>
      &middot;
      <a href="license.html">GPL-3.0 License</a>
      &middot;
      <a href="${REPO_URL}/issues" target="_blank" rel="noopener">Report an Issue</a>
    </p>
    <p class="disclaimer">
      Independent, unofficial Chrome extension. Not affiliated with, endorsed by, or sponsored by Google LLC. "Gemini" is a trademark of Google LLC.
    </p>
  </footer>
</body>
</html>
`;
}

function buildInteractiveDemoAssets() {
  const demoDir = path.join(OUT_DIR, 'demo-ext');
  const sharedDir = path.join(demoDir, 'shared');
  const contentDir = path.join(demoDir, 'content');
  const popupDir = path.join(demoDir, 'popup');
  const iconsDir = path.join(demoDir, 'icons');

  fs.mkdirSync(sharedDir, { recursive: true });
  fs.mkdirSync(contentDir, { recursive: true });
  fs.mkdirSync(popupDir, { recursive: true });
  fs.mkdirSync(iconsDir, { recursive: true });

  for (const f of ['themes.css', 'config.js', 'changelog.js', 'quota-client.js']) {
    fs.copyFileSync(path.join(ROOT, 'src', 'shared', f), path.join(sharedDir, f));
  }
  for (const f of ['overlay.css', 'overlay.js']) {
    const srcPath = path.join(ROOT, 'src', 'content', f);
    const destPath = path.join(contentDir, f);
    if (f === 'overlay.css') {
      // Keep outside percentage & reset labels visible inside the compact demo stage iframe
      const css = fs.readFileSync(srcPath, 'utf8').replace(
        /@media\s*\(\s*max-width\s*:\s*760px\s*\)/g,
        '@media (max-width: 300px)'
      );
      fs.writeFileSync(destPath, css, 'utf8');
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
  for (const f of ['popup.css', 'popup.js']) {
    fs.copyFileSync(path.join(ROOT, 'src', 'popup', f), path.join(popupDir, f));
  }
  for (const f of ['icon32.png', 'icon128.png']) {
    fs.copyFileSync(path.join(ROOT, 'icons', f), path.join(iconsDir, f));
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  const extVersion = manifest.version || '1.0.0';

  const demoShimJs = `/*
 * Quota HUD for Gemini — Live Interactive Website Demo Shim
 * Bridges chrome.storage/chrome.runtime between the real extension overlay and popup iframes.
 */
(function () {
  'use strict';

  var PREFIX = 'gq_live_demo_v1:';
  var listeners = [];

  function readKey(k) {
    try {
      var raw = localStorage.getItem(PREFIX + k);
      return raw ? JSON.parse(raw) : undefined;
    } catch (_) {
      return undefined;
    }
  }

  function writeKey(k, v) {
    try {
      localStorage.setItem(PREFIX + k, JSON.stringify(v));
    } catch (_) {}
  }

  function ensureSeeded() {
    var now = Date.now();
    if (!readKey('gq_accounts')) {
      writeKey('gq_accounts', {
        u0: { slotKey: 'u0', pathPrefix: '', email: 'alex@example.com', tier: 'Pro', lastSeenAt: now },
        u1: { slotKey: 'u1', pathPrefix: '/u/1', email: 'work@example.com', tier: 'Ultra', lastSeenAt: now }
      });
    }
    if (!readKey('gq_last_active_slot')) {
      writeKey('gq_last_active_slot', 'u0');
    }
    var existingQuotas = readKey('gq_quotas');
    if (!existingQuotas) {
      writeKey('gq_quotas', {
        u0: {
          fiveHour: { percentUsed: 38, resetsAtMs: now + 134 * 60000, resetText: null },
          weekly: { percentUsed: 86, resetsAtMs: now + 83 * 3600000, resetText: null },
          overageCredits: 226,
          tier: 'Pro',
          fetchedAt: now
        },
        u1: {
          fiveHour: { percentUsed: 15, resetsAtMs: now + 245 * 60000, resetText: null },
          weekly: { percentUsed: 42, resetsAtMs: now + 118 * 3600000, resetText: null },
          overageCredits: 500,
          tier: 'Ultra',
          fetchedAt: now
        }
      });
    } else {
      // Keep simulated reset countdowns fresh for returning visitors
      var refreshed = false;
      if (existingQuotas.u0 && existingQuotas.u0.fiveHour && existingQuotas.u0.fiveHour.resetsAtMs <= now + 60000) {
        existingQuotas.u0.fiveHour.resetsAtMs = now + 134 * 60000;
        refreshed = true;
      }
      if (existingQuotas.u0 && existingQuotas.u0.weekly && existingQuotas.u0.weekly.resetsAtMs <= now + 60000) {
        existingQuotas.u0.weekly.resetsAtMs = now + 83 * 3600000;
        refreshed = true;
      }
      if (existingQuotas.u1 && existingQuotas.u1.fiveHour && existingQuotas.u1.fiveHour.resetsAtMs <= now + 60000) {
        existingQuotas.u1.fiveHour.resetsAtMs = now + 245 * 60000;
        refreshed = true;
      }
      if (existingQuotas.u1 && existingQuotas.u1.weekly && existingQuotas.u1.weekly.resetsAtMs <= now + 60000) {
        existingQuotas.u1.weekly.resetsAtMs = now + 118 * 3600000;
        refreshed = true;
      }
      if (refreshed) writeKey('gq_quotas', existingQuotas);
    }
    if (readKey('gq_settings') === undefined) {
      writeKey('gq_use_sync', false);
      writeKey('gq_settings', {
        showBars: true,
        showOutsideLabels: true,
        showResetOnUi: false,
        showAccountBadge: false,
        labelSize: '12px',
        appearance: 'auto',
        colorTheme: 'classic',
        highContrast: false,
        accountSelection: 'auto',
        displayMode: 'remaining',
        syncSettings: false
      });
    }
  }

  ensureSeeded();

  function emitChanges(changes, areaName) {
    if (!changes || !Object.keys(changes).length) return;
    listeners.forEach(function (fn) {
      try { fn(changes, areaName || 'local'); } catch (_) {}
    });
  }

  function makeArea(areaName) {
    return {
      get: function (keys, cb) {
        var list = Array.isArray(keys) ? keys : (keys ? [keys] : []);
        var out = {};
        list.forEach(function (k) {
          var v = readKey(k);
          if (v !== undefined) out[k] = v;
        });
        if (cb) cb(out);
      },
      set: function (items, cb) {
        var changes = {};
        Object.keys(items || {}).forEach(function (k) {
          var oldVal = readKey(k);
          writeKey(k, items[k]);
          changes[k] = { oldValue: oldVal, newValue: items[k] };
        });
        emitChanges(changes, areaName);
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'gq-demo-storage-changed', changes: changes, areaName: areaName }, '*');
          }
        } catch (_) {}
        if (cb) cb();
      }
    };
  }

  window.chrome = {
    runtime: {
      id: 'quota-hud-live-demo',
      lastError: null,
      getManifest: function () { return { version: ${JSON.stringify(extVersion)} }; }
    },
    storage: {
      local: makeArea('local'),
      sync: makeArea('sync'),
      onChanged: {
        addListener: function (fn) {
          if (typeof fn === 'function' && listeners.indexOf(fn) === -1) listeners.push(fn);
        }
      }
    }
  };

  // Keep simulated quota fetches 100% local (never call gemini.google.com from the website demo)
  window.addEventListener('DOMContentLoaded', function () {
    if (window.GQClient) {
      window.GQClient.fetchQuotaForSlot = async function (slotInfo) {
        var key = (slotInfo && slotInfo.slotKey) || 'u0';
        var quotas = readKey('gq_quotas') || {};
        var snap = quotas[key] || quotas.u0;
        if (snap) {
          snap.fetchedAt = Date.now();
        }
        return snap || null;
      };
    }

    // Auto-report exact popup height so the demo iframe never shows a scrollbar
    var popupRoot = document.querySelector('.gq-popup');
    if (popupRoot && window.parent && window.parent !== window) {
      var sendHeight = function () {
        var h = Math.ceil(popupRoot.getBoundingClientRect().height);
        if (h > 0) {
          window.parent.postMessage({ type: 'gq-demo-popup-height', height: h }, '*');
        }
      };
      sendHeight();
      setTimeout(sendHeight, 120);
      popupRoot.addEventListener('click', function () {
        requestAnimationFrame(sendHeight);
        setTimeout(sendHeight, 60);
      });
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(sendHeight).observe(popupRoot);
      }
    }
  });

  window.addEventListener('message', function (ev) {
    var msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'gq-demo-storage-changed' && msg.changes) {
      emitChanges(msg.changes, msg.areaName || 'local');
      var refreshBtn = document.getElementById('refresh-btn');
      if (refreshBtn && msg.changes.gq_quotas) {
        refreshBtn.click();
      }
    } else if (msg.type === 'gq-demo-host-mode') {
      document.body.classList.toggle('dark-theme', Boolean(msg.dark));
      document.body.classList.toggle('light-theme', !msg.dark);
    }
  });
})();
`;
  fs.writeFileSync(path.join(demoDir, 'demo-shim.js'), demoShimJs, 'utf8');

  let popupHtml = fs.readFileSync(path.join(ROOT, 'src', 'popup', 'popup.html'), 'utf8');
  popupHtml = popupHtml
    .replace('</head>', '  <style>html,body{overflow:hidden !important;scrollbar-width:none;width:100% !important;max-width:360px !important;}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;}</style>\n</head>')
    .replace('<script src="../shared/config.js"></script>', '<script src="../demo-shim.js"></script>\n  <script src="../shared/config.js"></script>')
    .replace(/\.\.\/\.\.\/icons\//g, '../icons/');
  fs.writeFileSync(path.join(popupDir, 'popup.html'), popupHtml, 'utf8');

  const stageHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quota HUD Live Stage</title>
  <link rel="stylesheet" href="shared/themes.css" />
  <link rel="stylesheet" href="content/overlay.css" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      overflow: hidden;
      transition: background 0.2s ease, color 0.2s ease;
    }
    body.dark-theme {
      background: #0f0f0f;
      color: #e3e3e3;
    }
    body.light-theme {
      background: #ffffff;
      color: #1f1f1f;
    }
    .sim-canvas {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      padding: 24px 24px 36px;
    }
    .sim-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      opacity: 0.72;
    }
    .sim-greeting {
      text-align: center;
      margin: auto 0 28px;
      pointer-events: none;
    }
    .sim-greeting h2 {
      margin: 0 0 6px;
      font-size: 26px;
      font-weight: 600;
      background: linear-gradient(90deg, #4285f4, #a78bfa, #f59e0b);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .sim-greeting p {
      margin: 0;
      font-size: 13px;
      opacity: 0.7;
    }
    .input-area-container {
      position: relative;
      width: min(100% - 148px, 420px);
      margin-bottom: 18px;
    }
    input-area-v2 {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      min-height: 64px;
      border-radius: 32px;
      padding: 18px 24px;
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }
    body.dark-theme input-area-v2 {
      background: #1e1f20;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
    }
    body.light-theme input-area-v2 {
      background: #f0f4f9;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.10);
    }
    .text-input-field.simplified-input-area {
      width: 100%;
    }
    .ql-editor {
      width: 100%;
      min-height: 24px;
      max-height: 150px;
      overflow-y: auto;
      outline: none;
      font-size: 15px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .ql-editor:empty::before {
      content: "Ask Gemini...";
      opacity: 0.52;
      pointer-events: none;
    }
    .sim-footer-hint {
      font-size: 11px;
      opacity: 0.55;
      text-align: center;
    }
    /* Keep outside percentage labels & inline reset timers visible inside the compact demo iframe */
    @media (max-width: 760px) {
      .gq-overlay-root .gq-outside-label {
        display: flex;
      }
    }
  </style>
</head>
<body class="dark-theme">
  <div class="sim-canvas">
    <div class="sim-header">
      <span>Gemini (Simulated Chat)</span>
      <span>alex@example.com &middot; Pro</span>
    </div>

    <div class="sim-greeting">
      <h2>Hello, Alex</h2>
      <p>Hover either curved bar or click any setting in the popup on the right.</p>
    </div>

    <div class="input-area-container">
      <input-area-v2>
        <div class="text-input-field simplified-input-area">
          <div class="ql-editor" contenteditable="true" role="textbox" aria-label="Simulated Gemini prompt"></div>
        </div>
      </input-area-v2>
    </div>

    <div class="sim-footer-hint">Interactive preview running the exact Quota HUD for Gemini overlay &amp; popup code.</div>
  </div>
  <script src="demo-shim.js"></script>
  <script src="shared/config.js"></script>
  <script src="shared/changelog.js"></script>
  <script src="shared/quota-client.js"></script>
  <script src="content/overlay.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(demoDir, 'stage.html'), stageHtml, 'utf8');
}

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const file of ['index.html', 'style.css', 'demo.js', '.nojekyll']) {
    fs.copyFileSync(path.join(DOCS_DIR, file), path.join(OUT_DIR, file));
  }
  fs.cpSync(path.join(DOCS_DIR, 'assets'), path.join(OUT_DIR, 'assets'), { recursive: true });
  buildInteractiveDemoAssets();

  fs.writeFileSync(
    path.join(OUT_DIR, 'guide.html'),
    buildPageHtml({
      pageTitle: 'User Guide',
      pillText: 'Simple Step-by-Step Guide',
      mdFileName: 'guide.md',
      showToc: true,
      isGuide: true
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(OUT_DIR, 'privacy.html'),
    buildPageHtml({
      pageTitle: 'Privacy Policy',
      pillText: '100% Local & Private',
      mdFileName: 'privacy.md'
    }),
    'utf8'
  );

  const licenseRaw = fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8');
  const licenseExtra = `
    <section class="container doc-section">
      <div class="doc-card">
        <h2>Full License Text</h2>
        <p>Official verbatim copy from <a href="${REPO_URL}/blob/main/LICENSE" target="_blank" rel="noopener">LICENSE</a>:</p>
        <pre class="license-pre">${escapeHtml(licenseRaw)}</pre>
      </div>
    </section>`;

  fs.writeFileSync(
    path.join(OUT_DIR, 'license.html'),
    buildPageHtml({
      pageTitle: 'License (GNU GPL-3.0)',
      pillText: 'Free & Open Source Software',
      mdFileName: 'license.md',
      extraHtml: licenseExtra
    }),
    'utf8'
  );

  console.log(`Built GitHub Pages site in ${OUT_DIR}`);
}

main();
