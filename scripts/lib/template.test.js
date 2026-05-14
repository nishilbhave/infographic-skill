import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillSlots, expandEach, expandIf, compile, escape } from './template.js';

test('fillSlots replaces a simple {{title}}', () => {
  const out = fillSlots('<h1>{{title}}</h1>', { title: 'Hi' });
  assert.equal(out, '<h1>Hi</h1>');
});

test('fillSlots supports dot paths', () => {
  const out = fillSlots('<p>{{lane.color}}</p>', { lane: { color: 'green' } });
  assert.equal(out, '<p>green</p>');
});

test('fillSlots HTML-escapes by default', () => {
  const out = fillSlots('<p>{{x}}</p>', { x: '<script>&"a' });
  assert.equal(out, '<p>&lt;script&gt;&amp;&quot;a</p>');
});

test('fillSlots _raw opts out of full escaping but still escapes < and &', () => {
  const out = fillSlots('<pre>{{code_raw}}</pre>', { code: 'a & <b>' });
  assert.equal(out, '<pre>a &amp; &lt;b></pre>');
});

test('fillSlots returns empty string for missing keys', () => {
  const out = fillSlots('a{{nope}}b', { x: 1 });
  assert.equal(out, 'ab');
});

test('expandEach iterates over an array and exposes $index/$first/$last', () => {
  const tpl = '<ul><!--EACH:items--><li>{{$index1}}.{{name}}{{#if-last}}</li><!--/EACH--></ul>';
  // simpler:
  const tpl2 = '<!--EACH:items-->[{{$index}}-{{name}}-{{$first}}-{{$last}}]<!--/EACH-->';
  const out = expandEach(tpl2, { items: [{ name: 'a' }, { name: 'b' }, { name: 'c' }] });
  assert.equal(out, '[0-a-true-false][1-b-false-false][2-c-false-true]');
});

test('expandEach handles empty array', () => {
  const out = expandEach('A<!--EACH:items-->X<!--/EACH-->B', { items: [] });
  assert.equal(out, 'AB');
});

test('expandEach handles missing array', () => {
  const out = expandEach('A<!--EACH:items-->X<!--/EACH-->B', {});
  assert.equal(out, 'AB');
});

test('expandEach nests (lanes -> steps)', () => {
  const tpl =
    '<!--EACH:lanes-->L:{{name}}[<!--EACH:steps-->{{number}}<!--/EACH-->]<!--/EACH-->';
  const data = {
    lanes: [
      { name: 'A', steps: [{ number: 1 }, { number: 2 }] },
      { name: 'B', steps: [{ number: 3 }] },
    ],
  };
  const out = expandEach(tpl, data);
  assert.equal(out, 'L:A[12]L:B[3]');
});

test('expandIf renders when truthy', () => {
  const out = expandIf('A<!--IF:flag-->X<!--/IF-->B', { flag: true });
  assert.equal(out, 'AXB');
});

test('expandIf hides when falsy or missing', () => {
  assert.equal(expandIf('A<!--IF:flag-->X<!--/IF-->B', { flag: false }), 'AB');
  assert.equal(expandIf('A<!--IF:flag-->X<!--/IF-->B', {}), 'AB');
  assert.equal(expandIf('A<!--IF:items-->X<!--/IF-->B', { items: [] }), 'AB');
});

test('expandIf nests', () => {
  const tpl = '<!--IF:a--><!--IF:b-->Y<!--/IF--><!--/IF-->';
  assert.equal(expandIf(tpl, { a: true, b: true }), 'Y');
  assert.equal(expandIf(tpl, { a: true, b: false }), '');
  assert.equal(expandIf(tpl, { a: false, b: true }), '');
});

test('compile composes EACH then IF then slots', () => {
  const tpl =
    '<h1>{{title}}</h1><!--EACH:items--><p>{{name}}<!--IF:flag--> *<!--/IF--></p><!--/EACH-->';
  const data = {
    title: 'List',
    items: [
      { name: 'a', flag: true },
      { name: 'b', flag: false },
    ],
  };
  assert.equal(compile(tpl, data), '<h1>List</h1><p>a *</p><p>b</p>');
});

test('compile escapes user data inside EACH', () => {
  const tpl = '<!--EACH:items-->[{{x}}]<!--/EACH-->';
  const out = compile(tpl, { items: [{ x: '<i>' }] });
  assert.equal(out, '[&lt;i&gt;]');
});

test('escape helper covers all five entities', () => {
  assert.equal(escape(`a<&>"'b`), 'a&lt;&amp;&gt;&quot;&#39;b');
});

test('unclosed EACH throws', () => {
  assert.throws(() => expandEach('<!--EACH:items-->oops', { items: [] }), /Unclosed EACH/);
});
