import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './diamond.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, 12.5, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('basis clip: fB runs 0 to 1; 200 dies at fB = 1, stays at fB = 0; 111 grows', () => {
  const a = frame({ ...base, ...CLIPS.basis, t: 0 }).counts, b = frame({ ...base, ...CLIPS.basis, t: 7 }).counts;
  assert.equal(a.fB, 0); assert.ok(Math.abs(b.fB - 1) < 1e-9); assert.ok(a.I200 > 0.05); assert.ok(b.I200 < 1e-9); assert.ok(b.I111 > a.I111);
  assert.ok(!b.lines.includes(4) && !b.lines.includes(12) && a.lines.includes(4) && a.lines.includes(12));
});
test('compare clip: fcc, zinc blende (weak 200), diamond (no 200)', () => {
  const c = (type) => frame({ ...base, ...CLIPS.compare, type }).counts;
  assert.deepEqual(c('fcc').lines.slice(0, 5), [3, 4, 8, 11, 12]); assert.ok(c('zb').I200 > 0 && c('zb').I200 < c('fcc').I200 * 0.2); assert.deepEqual(c('dia').lines, [3, 8, 11]);
  assert.equal(frame({ ...base, ...CLIPS.compare, t: 7 }).counts.type, 'zb');
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.basis, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.basis, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.basis, t: 1, font: 'x"><script>' }).svg, /<script/);
});
