import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './phonon-polarisations.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 5.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('sequence steps through modes 1, 2, 4, 8', () => {
  assert.deepEqual([0.5, 4.5, 8.5, 12.5].map((t) => frame({ ...base, ...CLIPS.sequence, t }).counts.mode), [1, 2, 4, 15]);
});
test('moves over time', () => { assert.notEqual(frame({ ...base, ...CLIPS.both, t: 0 }).svg, frame({ ...base, ...CLIPS.both, t: 0.2 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.both, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.both, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.both, t: 1, font: 'x"><script>' }).svg, /<script/);
});

test('travelling clip: both polarisations in +k, longitudinal faster by sqrt(2), segments follow k', () => {
  const a = frame({ ...base, ...CLIPS.travelling, t: 1 }), b = frame({ ...base, ...CLIPS.travelling, t: 5 });
  assert.ok(Math.abs(a.counts.phaseSpeed.L / a.counts.phaseSpeed.T - Math.SQRT2) < 1e-12);
  assert.deepEqual([1, 5, 9].map((t) => frame({ ...base, ...CLIPS.travelling, t }).counts.mode), [0, 1, 2]);
  assert.notEqual(a.svg, frame({ ...base, ...CLIPS.travelling, t: 1.5 }).svg); assert.notEqual(a.svg, b.svg);
  assert.notEqual(frame({ ...base, ...CLIPS.travelling, t: 1, dir: 1 }).svg, frame({ ...base, ...CLIPS.travelling, t: 1, dir: -1 }).svg);
});
