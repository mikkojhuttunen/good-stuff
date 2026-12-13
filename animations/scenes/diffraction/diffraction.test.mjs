import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './diffraction.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, duration() - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration() }).svg); });
test('single slit swings between 3 and 10 wavelengths; double slit separation between 6 and 12', () => {
  assert.ok(Math.abs(frame({ ...base, ...CLIPS.single, t: 0 }).counts.a - 3) < 1e-9);
  assert.ok(Math.abs(frame({ ...base, ...CLIPS.single, t: 6 }).counts.a - 10) < 1e-9);
  assert.ok(Math.abs(frame({ ...base, ...CLIPS.double, t: 0 }).counts.d - 6) < 1e-9 && Math.abs(frame({ ...base, ...CLIPS.double, t: 6 }).counts.d - 12) < 1e-9);
  assert.ok(frame({ ...base, ...CLIPS.single, t: 6 }).counts.zeros > frame({ ...base, ...CLIPS.single, t: 0 }).counts.zeros);   // wider slit, more minima
});
test('waves move', () => { assert.notEqual(frame({ ...base, ...CLIPS.single, t: 0.1 }).svg, frame({ ...base, ...CLIPS.single, t: 0.15 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.double, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.double, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.double, t: 1, font: 'x"><script>' }).svg, /<script/);
});
