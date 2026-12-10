import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_FILE = path.resolve(ROOT, process.argv[2] || 'dist/quota-hud-for-gemini.user.js');
const PAGES_BASE = 'https://apintocr.github.io/Quota-HUD-for-Gemini';
const REPO_URL = 'https://github.com/apintocr/Quota-HUD-for-Gemini';

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function main() {
  const manifest = JSON.parse(readText('manifest.json'));
  const version = manifest.version || '1.0.0';
  const scriptUrl = `${PAGES_BASE}/quota-hud-for-gemini.user.js`;

  const header = `// ==UserScript==
// @name         ${manifest.name || 'Quota HUD for Gemini'}
// @namespace    ${REPO_URL}
// @version      ${version}
// @description  ${manifest.description || 'Lightweight 5-hour and weekly usage quota arcs integrated directly onto the Gemini web prompt bar.'}
// @author       ${manifest.author || 'António Pinto'}
// @license      GPL-3.0-or-later
// @match        https://gemini.google.com/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @homepageURL  ${PAGES_BASE}/
// @supportURL   ${REPO_URL}/issues
// @updateURL    ${scriptUrl}
// @downloadURL  ${scriptUrl}
// ==/UserScript==
`;

  const combinedCss = [
    readText('src/shared/themes.css'),
    readText('src/content/overlay.css'),
    readText('userscript/modal.css')
  ].join('\n\n');

  const jsModules = [
    readText('userscript/gm-adapter.js'),
    readText('src/shared/config.js'),
    readText('src/shared/changelog.js'),
    readText('src/shared/quota-client.js'),
    readText('src/content/overlay.js'),
    readText('userscript/settings-modal.js')
  ].join('\n\n');

  const output = `${header}
(function () {
  'use strict';

  var __GQ_VERSION__ = ${JSON.stringify(version)};
  var __GQ_CSS__ = ${JSON.stringify(combinedCss)};

  function injectStyles(cssText) {
    if (typeof GM_addStyle === 'function') {
      GM_addStyle(cssText);
      return;
    }
    var style = document.createElement('style');
    style.textContent = cssText;
    (document.head || document.documentElement).appendChild(style);
  }

  injectStyles(__GQ_CSS__);

${jsModules}
})();
`;

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, output, 'utf8');
  console.log(`Built userscript v${version} -> ${OUT_FILE} (${Buffer.byteLength(output, 'utf8')} bytes)`);
}

main();
