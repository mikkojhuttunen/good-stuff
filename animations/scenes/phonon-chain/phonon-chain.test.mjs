import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './phonon-chain.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('sequence steps through modes 1, 2, 4, 8', () => {
  const m = [0.5, 4.5, 8.5, 12.5].map((t) => frame({ ...base, ...CLIPS.sequence, t }).counts.mode);
  assert.deepEqual(m, [1, 2, 4, 8]);
});
test('mode clip moves, pluck evolves', () => {
  assert.notEqual(frame({ ...base, ...CLIPS.mode, t: 0 }).svg, frame({ ...base, ...CLIPS.mode, t: 0.2 }).svg);
  assert.notEqual(frame({ ...base, ...CLIPS.pluck, t: 0 }).svg, frame({ ...base, ...CLIPS.pluck, t: 2 }).svg);
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.mode, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.mode, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.mode, t: 1, font: 'x"><script>' }).svg, /<script/);
});
