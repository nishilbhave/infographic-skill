import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { shellHtml, computeIconBaseHref, ICONS_DIR, SKILL_DIR } from './io.js';

test('shellHtml escapes <title> against script injection', () => {
  const out = shellHtml({
    title: '<script>alert(1)</script>',
    body: '<main></main>',
    styles: '',
  });
  assert.match(out, /<title>&lt;script&gt;alert\(1\)&lt;\/script&gt;<\/title>/);
  assert.doesNotMatch(out, /<title><script>/);
});

test('shellHtml escapes <title> against onerror injection', () => {
  const out = shellHtml({
    title: '<img src=x onerror="alert(1)">',
    body: '',
    styles: '',
  });
  assert.doesNotMatch(out, /<img src=x/);
  assert.match(out, /&lt;img src=x onerror=/);
});

test('shellHtml escapes ampersands and quotes in title', () => {
  const out = shellHtml({ title: 'A & B "quoted"', body: '', styles: '' });
  assert.match(out, /<title>A &amp; B &quot;quoted&quot;<\/title>/);
});

test('shellHtml renders normal titles untouched (no over-escape)', () => {
  const out = shellHtml({ title: 'Hello World', body: '', styles: '' });
  assert.match(out, /<title>Hello World<\/title>/);
});

test('computeIconBaseHref returns a parseable file:// URL for outputs outside the skill dir', () => {
  // pathToFileURL guarantees correctness on both POSIX and Windows;
  // raw string concat would have produced `file://C:\Users\…` on Win32.
  const out = computeIconBaseHref('/tmp/elsewhere/foo.html');
  assert.match(out, /^file:\/\//);
  assert.doesNotThrow(() => new URL(out));
});

test('computeIconBaseHref returns "icons" when output sits at skill root', () => {
  const inside = join(SKILL_DIR, 'x.html');
  assert.equal(computeIconBaseHref(inside), 'icons');
});

test('computeIconBaseHref returns "../icons" when output is in out/ subdirectory', () => {
  // Regression: a literal "icons" href breaks because the browser resolves
  // src="icons/..." relative to out/x.html → out/icons/... which doesn't exist.
  const inside = join(SKILL_DIR, 'out', 'x.html');
  assert.equal(computeIconBaseHref(inside), '../icons');
});

test('computeIconBaseHref returns "../../icons" for deeper nesting', () => {
  const inside = join(SKILL_DIR, 'out', 'sub', 'x.html');
  assert.equal(computeIconBaseHref(inside), '../../icons');
});
