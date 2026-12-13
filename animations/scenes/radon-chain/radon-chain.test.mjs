import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './radon-chain.mjs';

const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 9, duration(c) - 0.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => {
  for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg);
});
test('moves over time', () => { for (const c of Object.values(CLIPS)) assert.notEqual(frame({ ...base, ...c, t: 2 }).svg, frame({ ...base, ...c, t: 6 }).svg); });
test('equilibrium clip: the four activities start apart and end equal (secular equilibrium)', () => {
  const a = frame({ ...base, ...CLIPS.equilibrium, t: 0.6 }).counts, b = frame({ ...base, ...CLIPS.equilibrium, t: 9.5 }).counts;
  assert.equal(a.equilibrium, false); assert.equal(b.equilibrium, true);
  assert.ok(b.rel.every((v) => Math.abs(v / b.rel[0] - 1) < 0.03) && b.rel[0] < 0.3 && b.rel[0] > 0.05, 'radon still decaying slowly: ' + b.rel);
});
test('lifelines clip: every atom is in the first stage at the start and most are in Pb-210 at the end', () => {
  const a = frame({ ...base, ...CLIPS.lifelines, t: 0.5 }).counts.stages, b = frame({ ...base, ...CLIPS.lifelines, t: 11 }).counts.stages;
  assert.deepEqual(a, [12, 0, 0, 0]); assert.equal(b.reduce((s, v) => s + v, 0), 12); assert.ok(b[3] >= 8, 'stages ' + b);
  assert.notEqual(frame({ ...base, ...CLIPS.lifelines, t: 6, seed: 5 }).svg, frame({ ...base, ...CLIPS.lifelines, t: 6, seed: 6 }).svg);
});
test('kit font, text off, unsafe font option', () => {
  for (const c of Object.values(CLIPS)) {
    assert.match(frame({ ...base, ...c, t: 4 }).svg, /font-family="Kolumbus_variable, cursive"/);
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, font: 'x"><script>' }).svg, /<script/);
  }
});
