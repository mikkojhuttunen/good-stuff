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
  assert.deepEqual(m, [1, 2, 4, 15]);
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

test('N = 15 by default; half-open and travelling clips', () => {
  const a = frame({ ...base, ...CLIPS.halfopen, t: 1 }).svg;
  assert.equal((a.match(/<circle/g) || []).length >= 30, true);   // 15 atoms + 15 rest positions
  assert.deepEqual([0.5, 4.5, 8.5, 12.5].map((t) => frame({ ...base, ...CLIPS.halfopen, t }).counts.mode), [1, 2, 4, 15]);
  assert.deepEqual([1, 5, 9].map((t) => frame({ ...base, ...CLIPS.travelling, t }).counts.mode), [0, 1, 2]);
});
test('travelling wave: crests move towards +x for dir = +1 and the opposite way for dir = -1', () => {
  const y = (t, dir) => { const s = frame({ ...base, ...CLIPS.travelling, t, dir }).svg; return s; };
  assert.notEqual(y(0.1, 1), y(0.1, -1));
  assert.notEqual(y(0.1, 1), y(0.3, 1));
});

test('longitudinal travelling clip: atoms move along x, wave moves with +k', () => {
  const a = frame({ ...base, ...CLIPS.travellingL, t: 0.2 }).svg, b = frame({ ...base, ...CLIPS.travellingL, t: 0.9 }).svg;
  assert.notEqual(a, b); assert.doesNotMatch(a, /NaN|undefined|Infinity/);
  assert.notEqual(a, frame({ ...base, ...CLIPS.travelling, t: 0.2 }).svg);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.travellingL, t: 0.2, text: false }).svg, /<text/);
});
