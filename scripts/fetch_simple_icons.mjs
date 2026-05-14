#!/usr/bin/env node
// Refresh brand SVGs from the Simple Icons CDN (CC0).
// Run from anywhere; writes into ../icons/brands/ relative to this script.
//
// Usage:
//   node fetch_simple_icons.mjs

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = dirname(__filename);
const BRAND_DIR = join(SCRIPT_DIR, '..', 'icons', 'brands');

// pairs: [simpleIconsSlug, localFilename (without extension)]
const BRANDS = [
  ['postgresql',  'postgres'],
  ['mysql',       'mysql'],
  ['mongodb',     'mongodb'],
  ['redis',       'redis'],
  ['apachekafka', 'kafka'],
  ['rabbitmq',    'rabbitmq'],
  ['nginx',       'nginx'],
  ['docker',      'docker'],
  ['kubernetes',  'kubernetes'],
  ['awslambda',   'aws-lambda'],
  ['github',      'github'],
  ['grpc',        'grpc'],         // currently 404 on the CDN — kept in for future restoration
  ['graphql',     'graphql'],
  ['openapi',     'openapi'],      // currently 404 on the CDN
  ['prometheus',  'prometheus'],
];

const CDN = (slug) =>
  `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`;

async function main() {
  await mkdir(BRAND_DIR, { recursive: true });
  let ok = 0, fail = 0;
  for (const [slug, name] of BRANDS) {
    try {
      const resp = await fetch(CDN(slug));
      if (!resp.ok) {
        console.error(`  ✗ ${name}  (HTTP ${resp.status})`);
        fail++;
        continue;
      }
      const svg = await resp.text();
      await writeFile(join(BRAND_DIR, `${name}.svg`), svg, 'utf8');
      console.log(`  ✓ ${name}.svg`);
      ok++;
    } catch (err) {
      console.error(`  ✗ ${name}  (${err.message})`);
      fail++;
    }
  }
  console.log(`\n  ${ok} succeeded, ${fail} failed.`);
  if (fail > 0) {
    console.log(`  (Slugs that 404 on the CDN are typically retired by Simple Icons due to brand-policy. Substitute by hand or generate via Gemini in the same visual style.)`);
  }
}

main();
