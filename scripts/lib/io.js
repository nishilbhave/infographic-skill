// Impure side-effects: filesystem reads/writes, browser open.

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, isAbsolute, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { platform } from 'node:os';

import { compile, escape } from './template.js';
import { buildIndex, rewriteIcons } from './icons.js';
import { validate } from './schema.js';

const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = dirname(__filename);                  // …/scripts/lib
const SKILL_DIR = dirname(dirname(SCRIPT_DIR));          // …/bytebytego-diagram
const TEMPLATE_DIR = join(SKILL_DIR, 'templates');
const STYLES_PATH = join(SKILL_DIR, 'styles', 'base.css');
const ICONS_DIR = join(SKILL_DIR, 'icons');

const ICON_CATEGORIES = [
  'devices', 'services', 'data', 'people',
  'actions', 'connectors', 'brands', 'abstract',
];

async function readTemplate(name) {
  const path = join(TEMPLATE_DIR, `${name}.html`);
  return readFile(path, 'utf8');
}

async function readStyles() {
  if (!existsSync(STYLES_PATH)) return '';
  return readFile(STYLES_PATH, 'utf8');
}

async function buildIconIndex() {
  const map = {};
  for (const cat of ICON_CATEGORIES) {
    const dir = join(ICONS_DIR, cat);
    if (!existsSync(dir)) { map[cat] = []; continue; }
    const files = await readdir(dir);
    map[cat] = files.filter((f) => /\.(png|svg|jpg|jpeg)$/i.test(f));
  }
  return buildIndex(map);
}

async function writeOutput(html, outPath) {
  await writeFile(outPath, html, 'utf8');
  return outPath;
}

function openInBrowser(outPath) {
  const cmd = platform() === 'darwin' ? 'open' : platform() === 'win32' ? 'start' : 'xdg-open';
  try {
    const child = spawn(cmd, [outPath], { detached: true, stdio: 'ignore' });
    child.unref();
    return true;
  } catch { return false; }
}

function shellHtml({ title, body, styles }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1240">
<title>${escape(title)}</title>
<style>
${styles}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

// If output lives inside the skill folder, use a relative href so the file is portable.
// The href must be relative to the output file's directory — emitting a literal "icons"
// breaks when output is in a subdirectory like out/, since the browser resolves
// src="icons/..." against the output's URL (out/icons/...) not the skill root.
// Otherwise, use a file:// absolute href so icons resolve when opened in browser.
function computeIconBaseHref(outPath) {
  const abs = isAbsolute(outPath) ? outPath : join(process.cwd(), outPath);
  if (abs.startsWith(SKILL_DIR)) {
    return relative(dirname(abs), ICONS_DIR) || '.';
  }
  // pathToFileURL handles Windows drive letters and backslash conversion;
  // raw string concat would yield invalid `file://C:\Users\…` URLs on Win32.
  return pathToFileURL(ICONS_DIR).href;
}

async function render({ templateName, data, outPath, doOpen = true }) {
  const v = validate(templateName, data);
  if (!v.ok) {
    const e = new Error(`Schema validation failed:\n  - ${v.errors.join('\n  - ')}`);
    e.errors = v.errors;
    throw e;
  }
  const tplBody = await readTemplate(templateName);
  const filled = compile(tplBody, data);
  const styles = await readStyles();
  const iconIndex = await buildIconIndex();
  const iconBaseHref = computeIconBaseHref(outPath);
  const withIcons = rewriteIcons(filled, iconIndex, { iconBaseHref });
  const finalHtml = shellHtml({ title: data.title, body: withIcons, styles });
  await writeOutput(finalHtml, outPath);
  if (doOpen) openInBrowser(outPath);
  return outPath;
}

export {
  readTemplate, readStyles, buildIconIndex, writeOutput, openInBrowser,
  shellHtml, render, computeIconBaseHref, SKILL_DIR, TEMPLATE_DIR, ICONS_DIR,
};
