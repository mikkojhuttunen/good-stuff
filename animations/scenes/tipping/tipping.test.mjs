import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './tipping.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const v = at('twins', 4); near(v.Te[0], -47, 0.5); near(v.Ts[0], 464, 0.5); assert.ok(v.take[0] < v.take[1]); const f = at('feedback', 4); near(f.limit, 2.5, 1e-9); near(f.earth, 3, 1e-9); near(f.a, 2.5, 0.05); assert.ok(f.b > 10);
  const l = at('limit', 4); near(l.limit, 282, 0.1); near(l.Q, 238, 0.5); near(l.young, 320, 3); near(l.at15, l.Q, 0.01); assert.ok(l.young > l.limit); near(at('push', 2).t, 15, 0.7); assert.ok(at('push', 3).t < at('push', 0).states[1]); near(at('push', 4).t, -23, 1.5);
  near(at('ocean', 0).flow, 100, 0.1); const w = at('ocean', 2).flow; assert.ok(w > 60 && w < 90); assert.ok(at('ocean', 3).flow < 5 && at('ocean', 4).flow < 5 && Math.abs(at('ocean', 4).F - at('ocean', 0).F) < 1e-9);
  const h = at('loop', 3); near(h.sun, 1, 1e-9); near(h.t, -23, 0.7); near(at('loop', 0).t, 15, 0.1); near(100 * h.tips.down, 89, 0.5); near(100 * h.tips.up, 120, 0.5); assert.ok(at('loop', 2).t < -20 && at('loop', 4).t > 20);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
