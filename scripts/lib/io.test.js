import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shellHtml } from './io.js';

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
