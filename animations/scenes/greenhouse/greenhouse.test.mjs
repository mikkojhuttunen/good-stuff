import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './greenhouse.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const b = at('balance', 4); near(b.T, -19, 0.5); near(b.in, 238, 0.5); near(b.out, 238, 1); near(b.back, 102, 0.5); assert.ok(at('balance', 2).out < 200); const s = at('spectra', 4); near(s.peaks[0], 0.5, 0.05); near(s.peaks[1], 10, 0.1); assert.ok(s.cross.every(v => v < 0.015));
  assert.ok(at('molecule', 0).bend === 0 && Math.abs(at('molecule', 2).bend) > 0.9); const l = at('layer', 3); near(l.eps, 0.78, 0.005); near(l.Ts, 15, 0.1); near(l.layer, 153, 0.5); near(l.through + l.layer, 238, 0.5); near(l.full, 30, 0.7); near(at('layer', 0).Ts, -19, 0.5);
  near(at('more', 0).h, 5, 0.2); near(at('more', 2).missing, 3.7, 0.05); near(at('more', 4).missing, 0, 0.05); near(at('more', 4).dT, 1, 0.05); const d = at('doubling', 4); near(d.step, 3.7, 0.05); near(d.now, 2.3, 0.05); assert.deepEqual(d.ecs, [2.5, 3, 4]);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
