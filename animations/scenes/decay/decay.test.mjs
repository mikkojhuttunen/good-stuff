import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './decay.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 1, 4, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('the decay clip starts with all nuclei and ends near N0 / 2^5 (seeded, so repeatable)', () => {
  assert.equal(frame({ ...base, ...CLIPS.decay, t: 0.5 }).counts.alive, 100);
  const end = frame({ ...base, ...CLIPS.decay, t: duration(CLIPS.decay) - 0.01 }).counts.alive;
  assert.ok(end <= 12 && end >= 0, 'alive ' + end);
  const half = frame({ ...base, ...CLIPS.decay, t: 0.8 + 2 }).counts.alive; assert.ok(half > 35 && half < 65, 'after one half-life ' + half);
});
test('chain clip: parent falls', () => {
  assert.ok(frame({ ...base, ...CLIPS.chain, t: 0.8 }).counts.alive > frame({ ...base, ...CLIPS.chain, t: 8 }).counts.alive);
});
test('kit font, text off, font option safe', () => {
  assert.match(frame({ ...base, ...CLIPS.decay, t: 3 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.chain, t: 5, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.chain, t: 5, font: 'x"><script>' }).svg, /<script/);
});
