import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './phonon-diatomic.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, both polarisations', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const pol of ['T', 'L']) for (const t of [0, 0.7, 6.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang, pol }).svg; assert.equal(a, frame({ ...base, ...c, t, lang, pol }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + pol + ' t=' + t);
  }
});
test('branches clip steps through acoustic, acoustic, optical, optical', () => {
  assert.deepEqual([1, 6, 11, 16].map((t) => frame({ ...base, ...CLIPS.branches, t }).counts.branch), ['acoustic', 'acoustic', 'optical', 'optical']);
});
test('moves over time, and +k differs from -k', () => {
  assert.notEqual(frame({ ...base, ...CLIPS.wave, t: 0.1 }).svg, frame({ ...base, ...CLIPS.wave, t: 0.4 }).svg);
  assert.notEqual(frame({ ...base, ...CLIPS.wave, t: 0.4, dir: 1 }).svg, frame({ ...base, ...CLIPS.wave, t: 0.4, dir: -1 }).svg);
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.wave, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.wave, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.wave, t: 1, font: 'x"><script>' }).svg, /<script/);
});
