import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, resolveIconRef, rewriteIcons } from './icons.js';

const INDEX = buildIndex({
  devices: ['web-globe.png', 'mobile-ui.png'],
  services: ['microservice.png', 'api-gateway.png'],
  brands: ['kafka.svg', 'grpc.svg'],
});

test('buildIndex maps name (without extension) to category+filename', () => {
  assert.deepEqual(resolveIconRef('web-globe', INDEX), {
    category: 'devices',
    filename: 'web-globe.png',
  });
  assert.deepEqual(resolveIconRef('kafka', INDEX), {
    category: 'brands',
    filename: 'kafka.svg',
  });
});

test('resolveIconRef returns null for unknown names', () => {
  assert.equal(resolveIconRef('does-not-exist', INDEX), null);
});

test('rewriteIcons replaces icon:foo-bar with an img tag', () => {
  const out = rewriteIcons('before <p>icon:web-globe</p> after', INDEX);
  assert.match(out, /<img src="icons\/devices\/web-globe\.png" alt="web-globe" class="bbg-icon" \/>/);
});

test('rewriteIcons handles multiple tokens', () => {
  const out = rewriteIcons('icon:web-globe icon:microservice icon:kafka', INDEX);
  assert.match(out, /icons\/devices\/web-globe\.png/);
  assert.match(out, /icons\/services\/microservice\.png/);
  assert.match(out, /icons\/brands\/kafka\.svg/);
});

test('rewriteIcons leaves non-icon text untouched', () => {
  const out = rewriteIcons('text without tokens', INDEX);
  assert.equal(out, 'text without tokens');
});

test('rewriteIcons emits placeholder for unknown icon', () => {
  const out = rewriteIcons('icon:nonsense', INDEX);
  assert.match(out, /bbg-icon--missing/);
  assert.match(out, /data-icon="nonsense"/);
});

test('rewriteIcons accepts custom iconBaseHref', () => {
  const out = rewriteIcons('icon:web-globe', INDEX, { iconBaseHref: '../icons' });
  assert.match(out, /src="\.\.\/icons\/devices\/web-globe\.png"/);
});
