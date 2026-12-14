import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './template.mjs';

// Copy these tests with the scene: they are the minimum every scene must pass.
const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { const c = CLIPS.demo, d = duration(c); assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: d }).svg); });
test('moves over time', () => { assert.notEqual(frame({ ...base, ...CLIPS.demo, t: 1 }).svg, frame({ ...base, ...CLIPS.demo, t: 3 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.demo, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.demo, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.demo, t: 1, font: 'x"><script>' }).svg, /<script/);
});
test('every gradient a frame refers to is defined in it', () => {
  const { svg } = frame({ ...CLIPS.demo, t: 2 }), ids = new Set([...svg.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(m[1]), 'missing ' + m[1]);
});
