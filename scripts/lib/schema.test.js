import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from './schema.js';

test('rejects unknown template', () => {
  const { ok, errors } = validate('not-a-template', { title: 'x' });
  assert.equal(ok, false);
  assert.match(errors[0], /unknown template/);
});

test('requires title', () => {
  const { ok, errors } = validate('comparison-3col', { lanes: [] });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /title/.test(e)));
});

test('comparison-3col requires 2 or 3 lanes', () => {
  const { ok, errors } = validate('comparison-3col', {
    title: 't', lanes: [{ name: 'a', color: 'green' }],
  });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /lanes must have 2 or 3/.test(e)));
});

test('comparison-3col rejects invalid color', () => {
  const { ok, errors } = validate('comparison-3col', {
    title: 't', lanes: [{ name: 'a', color: 'cyan' }, { name: 'b', color: 'green' }],
  });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /color must be one of/.test(e)));
});

test('enforces step budget', () => {
  const lane = {
    name: 'a', color: 'green',
    steps: [1, 2, 3, 4, 5].map((n) => ({ number: n, dir: 'right', label: '' })),
  };
  const { ok, errors } = validate('comparison-3col', {
    title: 't', lanes: [lane, { name: 'b', color: 'blue' }],
  });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /steps exceeds max 4/.test(e)));
});

test('enforces code block 6 lines × 60 cols', () => {
  const tooMany = '1\n2\n3\n4\n5\n6\n7';
  const lane = {
    name: 'a', color: 'green',
    steps: [{ number: 1, dir: 'right', codeBlock: { text: tooMany } }],
  };
  const { ok, errors } = validate('comparison-3col', {
    title: 't', lanes: [lane, { name: 'b', color: 'blue' }],
  });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /exceeds 6 lines/.test(e)));
});

test('enforces 14-word caption budget', () => {
  const longCap = Array(20).fill('word').join(' ');
  const { ok, errors } = validate('comparison-3col', {
    title: 't', caption: longCap,
    lanes: [{ name: 'a', color: 'green' }, { name: 'b', color: 'blue' }],
  });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /14 words/.test(e)));
});

test('request-response requires client+server+steps', () => {
  const { ok, errors } = validate('request-response', { title: 't' });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /client/.test(e)));
  assert.ok(errors.some((e) => /server/.test(e)));
  assert.ok(errors.some((e) => /steps/.test(e)));
});

test('pubsub-flow requires broker + arrays', () => {
  const { ok, errors } = validate('pubsub-flow', { title: 't' });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /broker/.test(e)));
  assert.ok(errors.some((e) => /publishers/.test(e)));
  assert.ok(errors.some((e) => /subscribers/.test(e)));
});

test('before-after requires both sides', () => {
  const { ok, errors } = validate('before-after', { title: 't' });
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /before.*after/.test(e)));
});

test('accepts a minimal valid comparison-3col', () => {
  const { ok, errors } = validate('comparison-3col', {
    title: 't',
    lanes: [{ name: 'A', color: 'green' }, { name: 'B', color: 'blue' }],
  });
  assert.equal(ok, true, `expected valid, got: ${errors.join('; ')}`);
});
