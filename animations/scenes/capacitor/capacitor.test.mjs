import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './capacitor.mjs';
import { base as run, base as base2, BASE, C0, slower, empty, leak, switched, TAU, FAST_T } from './setup.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the solved circuits follow the closed formulas', () => {
  for (const t of [0.3, 1.5, 4]) { near(run(t).u, 9 * (1 - Math.exp(-t / 1.5)), 1e-4); near(slower(t).u, 9 * (1 - Math.exp(-t / 3)), 1e-4); near(empty(t).u, 9 * Math.exp(-t / 1.5), 1e-4); near(leak(t).u, 6 * (1 - Math.exp(-t / 1)), 2e-4); near(run(t).i, (9 - run(t).u) / 1000, 1e-7); }
});
test('the numbers in the captions are the numbers in the picture', () => {
  near(at('charge', 2).u, 5.7, 0.05); near(at('charge', 3).u, 8.55, 0.05); assert.ok(at('charge', 4).i < 0.1); near(at('why', 1).u, 4.5, 0.01); near(at('why', 2).ur, 2.25, 0.01); near(at('tau', 1).a, 5.69, 0.01); near(at('tau', 2).b, 5.69, 0.01); near(at('discharge', 1).u, 4.5, 0.01); near(at('discharge', 3).u, 1.125, 0.01); near(at('leak', 3).u, 6, 0.01); near(at('leak', 3).i, 3, 0.01);
});
test('switched source: the slope law holds, the fast one settles round the mean', () => {
  const f = switched(FAST_T), h = 1e-6; for (const t of [0.2, 0.5, 3.1, 11.65]) near((f(t + h).u - f(t - h).u) / (2 * h), (f(t).e - f(t).u) / TAU, 1e-3); let s = 0; for (let i = 0; i < 600; i++) s += f(11.4 + i / 1000).u / 600; near(s, 4.5, 0.02); assert.ok(f(11.7).u - f(11.4).u < 1); near(switched(6)(3).u, 9 * (1 - Math.exp(-2)), 1e-9);
});
test('twice the capacitance: the same time constant as twice the resistance, but the full first current', () => { const c = BASE.set({ C: { C: 2 * C0 } }).transient({ tEnd: 4, dt: 0.01 }), a = c.rows[0], b = c.rows[300]; near(a.I.R, 0.009, 1e-9); near(b.uc.C, 9 * (1 - Math.exp(-1)), 1e-3); });
test('the current turns round when the capacitor empties', () => { assert.ok(base2(0.1).I.C > 0 && empty(0.1).I.C < 0 && switched(6)(3.5).i < 0); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, 6.9, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
