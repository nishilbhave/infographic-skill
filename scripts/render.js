#!/usr/bin/env node
// CLI entrypoint for the bytebytego-diagram skill.
// Usage:
//   node render.js <template-name> <data.json> [out.html] [--no-open]

import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './lib/io.js';

const __filename = fileURLToPath(import.meta.url);

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length < 2 || argv.includes('--help') || argv.includes('-h')) {
    printUsage();
    process.exit(argv.length < 2 ? 1 : 0);
  }
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  const positional = argv.filter((a) => !a.startsWith('--'));

  const [templateName, dataPath, outPathArg] = positional;
  const dataAbs = resolve(process.cwd(), dataPath);
  const data = JSON.parse(await readFile(dataAbs, 'utf8'));
  const outPath = outPathArg
    ? resolve(process.cwd(), outPathArg)
    : resolve(process.cwd(), `bbg-${slugify(data.title || templateName)}.html`);
  const doOpen = !flags.has('--no-open');

  try {
    const written = await render({ templateName, data, outPath, doOpen });
    console.log(`✓ rendered  ${written}`);
    if (doOpen) console.log(`  opened in browser`);
  } catch (err) {
    console.error(`✗ ${err.message}`);
    process.exit(2);
  }
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'diagram';
}

function printUsage() {
  process.stdout.write(`bytebytego-diagram — render an infographic from a template + data file

Usage:
  node render.js <template-name> <data.json> [out.html] [--no-open]

Templates:
  comparison-3col   — hero, 2-3 side-by-side lanes
  request-response  — single client→server flow
  pubsub-flow       — publisher → broker → subscribers
  layered-arch      — vertically stacked architecture layers
  before-after      — old vs new redesign

Examples:
  node render.js comparison-3col data.json
  node render.js request-response /tmp/auth.json /tmp/auth.html --no-open
`);
}

main();
