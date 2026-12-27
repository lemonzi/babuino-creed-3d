#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const ASSETS_DIR = path.join(ROOT, 'assets');
const DIST_DIR = path.join(ROOT, 'dist');

const ENTRY_JS = path.join(SRC_DIR, 'main.js');
const SRC_CSS = path.join(SRC_DIR, 'styles.css');
const OUT_BUNDLE_JS = path.join(ASSETS_DIR, 'bundle.js');
const OUT_ASSETS_CSS = path.join(ASSETS_DIR, 'styles.css');
const OUT_DIST_HTML = path.join(DIST_DIR, 'babuino-creed-3d.html');

const FAVICON_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%230a1210'/%3E%3Ccircle cx='32' cy='32' r='21' stroke='%23f0b84b' stroke-width='3' fill='none'/%3E%3Cpath d='M32 16C41 16 47 23 47 32C47 40 40 46 32 46C25 46 20 41 20 34C20 28 25 24 31 24C36 24 39 28 39 32C39 36 36 38 32 38' stroke='%232ee6a6' stroke-width='3.5' stroke-linecap='round' fill='none'/%3E%3Ccircle cx='32' cy='32' r='4' fill='%23e85d3f'/%3E%3C/svg%3E";

function escapeInlineStyle(css) {
  return css.replace(/<\/style/gi, '<\\/style');
}

function escapeInlineScript(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

function checkNoExternalUrlsInSource(filePath, label) {
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = content.match(/https?:\/\/[^\s"'`)>]+/gi) || [];
  const disallowed = matches.filter(
    (u) =>
      !u.startsWith('http://www.w3.org/') &&
      !u.startsWith('https://www.w3.org/') &&
      !u.startsWith('https://lemonzi.github.io/babuino-creed/')
  );
  if (disallowed.length > 0) {
    throw new Error(`External network URL found in ${label}: ${disallowed.join(', ')}`);
  }
}

async function build() {
  if (!fs.existsSync(ENTRY_JS)) {
    throw new Error(`Missing entry point: ${ENTRY_JS}`);
  }
  if (!fs.existsSync(SRC_CSS)) {
    throw new Error(`Missing stylesheet: ${SRC_CSS}`);
  }

  // Audit all first-party src/* files for external network URLs
  for (const name of fs.readdirSync(SRC_DIR)) {
    const full = path.join(SRC_DIR, name);
    if (fs.statSync(full).isFile() && (name.endsWith('.js') || name.endsWith('.css'))) {
      checkNoExternalUrlsInSource(full, `src/${name}`);
    }
  }

  const result = await esbuild.build({
    entryPoints: [ENTRY_JS],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    legalComments: 'none',
    write: false,
    logLevel: 'info'
  });

  if (!result.outputFiles || result.outputFiles.length === 0) {
    throw new Error('esbuild produced no output files');
  }

  const bundleJs = result.outputFiles[0].text;
  const cssRaw = fs.readFileSync(SRC_CSS, 'utf8');

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  fs.writeFileSync(OUT_BUNDLE_JS, bundleJs, 'utf8');
  fs.writeFileSync(OUT_ASSETS_CSS, cssRaw, 'utf8');

  const offlineHtml = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />',
    '  <meta name="theme-color" content="#0a1210" />',
    '  <title>Canopy Runner: Babuino</title>',
    `  <link rel="icon" type="image/svg+xml" href="${FAVICON_URI}" />`,
    '  <style>html,body,#game-shell,#game-canvas{margin:0;padding:0;width:100%;height:100%;background:#0a1210;color:#f7f1e3;overflow:hidden;}</style>',
    '  <style>',
    escapeInlineStyle(cssRaw),
    '  </style>',
    '</head>',
    '<body>',
    '  <div id="game-shell">',
    '    <canvas id="game-canvas" aria-label="Canopy Runner: Babuino"></canvas>',
    '    <div id="hud-root"></div>',
    '  </div>',
    '  <script>',
    escapeInlineScript(bundleJs),
    '  </script>',
    '</body>',
    '</html>',
    ''
  ].join('\n');

  fs.writeFileSync(OUT_DIST_HTML, offlineHtml, 'utf8');

  const jsBytes = Buffer.byteLength(bundleJs, 'utf8');
  const cssBytes = Buffer.byteLength(cssRaw, 'utf8');
  const htmlBytes = Buffer.byteLength(offlineHtml, 'utf8');

  console.log(`Built ${path.relative(ROOT, OUT_BUNDLE_JS)}: ${jsBytes} bytes (${(jsBytes / 1024).toFixed(1)} KB)`);
  console.log(`Copied ${path.relative(ROOT, OUT_ASSETS_CSS)}: ${cssBytes} bytes (${(cssBytes / 1024).toFixed(1)} KB)`);
  console.log(`Built ${path.relative(ROOT, OUT_DIST_HTML)}: ${htmlBytes} bytes (${(htmlBytes / 1024).toFixed(1)} KB)`);
}

build().catch((err) => {
  console.error('BUILD FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
