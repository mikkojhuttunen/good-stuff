import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './collisions.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => {
  const c = CLIPS.compare, d = duration(c);
  assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: d }).svg);
});
test('moves over time', () => { assert.notEqual(frame({ ...base, ...CLIPS.compare, t: 0 }).svg, frame({ ...base, ...CLIPS.compare, t: 1 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.compare, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.compare, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.compare, t: 1, font: 'x"><script>' }).svg, /<script/);
});
test('same approach, different outcomes at contact in both languages', () => {
  assert.match(frame().svg, /Elastic and inelastic/);
  assert.match(frame({ lang: 'fi' }).svg, /Kimmoisa ja kimmoton/);
  const rows = t => frame({ t }).counts.rows;
  assert.deepEqual(rows(3)[0], rows(3)[1]);
  for (const t of [3.6, 5, 7]) {
    assert.deepEqual(rows(t).map(r => r.v), [[0, 2], [1, 1]]);
    assert.deepEqual(rows(t).map(r => [r.momentum, r.kinetic]), [[2, 2], [2, 1]]);
  }
});
