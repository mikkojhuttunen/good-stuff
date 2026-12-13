import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './grating.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.4, 3.3, 7, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('slits clip: N counts 1..8, N - 2 weak maxima', () => {
  for (let n = 1; n <= 8; n++) { const r = frame({ ...base, ...CLIPS.slits, t: (n - 1) * 2 + 1.5 }).counts; assert.equal(r.N, n); assert.equal(r.weak, Math.max(0, n - 2)); }
});
test('envelope clip: missing orders appear when d / a is a whole number', () => {
  const at = (a) => frame({ ...base, ...CLIPS.envelope, t: 0, a }).counts.missing;
  assert.equal(at(3), 4); assert.equal(at(2), 2); assert.equal(at(1.5), 2); assert.equal(at(1.2), 0); assert.equal(at(5), 0);
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.slits, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.slits, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.slits, t: 1, font: 'x"><script>' }).svg, /<script/);
});
