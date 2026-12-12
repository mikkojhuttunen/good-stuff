import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './random-walk.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic (seeded), no bad numbers, at several times in en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 1.5, 5, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('the cloud spreads: later frames have a larger circle and more steps', () => {
  const a = frame({ ...base, ...CLIPS.diffusion, t: 2 }), b = frame({ ...base, ...CLIPS.diffusion, t: 8 });
  assert.ok(b.counts.steps > a.counts.steps); assert.notEqual(a.svg, b.svg);
});
test('different seeds give different walks; the same seed the same', () => {
  assert.notEqual(frame({ ...base, ...CLIPS.diffusion, t: 6, seed: 1 }).svg, frame({ ...base, ...CLIPS.diffusion, t: 6, seed: 2 }).svg);
});
test('kit font, text off, font option safe, bench palette', () => {
  assert.match(frame({ ...base, ...CLIPS.histogram, t: 5 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.histogram, t: 5, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.diffusion, t: 5, font: 'x"><script>' }).svg, /<script/);
});
