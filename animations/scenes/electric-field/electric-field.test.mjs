import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './electric-field.mjs';
import { linesOf, landV, landE, ball, T1 } from './setup.mjs';
import { slope } from '../../engine/physics/calculus.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  near(at('coulomb', 0).f, 2.247, 0.001); near(at('coulomb', 1).f / at('coulomb', 0).f, 0.25); near(at('coulomb', 2).f / at('coulomb', 0).f, 1 / 9); assert.equal(at('coulomb', 4).sign, -1);
  near(at('lines', 1).share, -1); near(at('lines', 4).zero, 5); near(at('lines', 4).pushes[0], at('lines', 4).pushes[1]); assert.ok(at('lines', 3).pushes[0] > 2 * at('lines', 3).pushes[1]); near(at('lines', 5).share, 4); near(at('lines', 5).zero, 10 / 3); near(at('lines', 5).pushes[0], at('lines', 5).pushes[1]); near(at('plates', 0).f, 40e-6, 1e-12); near(at('plates', 1).x, 2.5);
  near(at('height', 2).ep, 1, 1e-6); near(at('height', 3).ek, 2, 1e-6); near(at('height', 3).v, 0.2, 1e-6); near(at('landscape', 2).V, 0, 1e-6); near(at('landscape', 2).E, 56.2, 0.1); near(at('landscape', 3).E, 0, 1e-6); [1, 3, 6, 10].forEach((d, i) => near(at('edge', i).d, d)); near(at('edge', 0).side, 1, 0.005); near(at('edge', 0).mid, 1, 0.005); near(at('edge', 1).mid, 0.994, 0.001); near(at('edge', 3).side, 1.17, 0.005); near(at('edge', 3).mid, 0.91, 0.005);
});
test('the slope of the landscape is the field; energy is kept on the slope', () => { for (const [x, y] of [[0, 0], [-1.5, 0], [1, 3]]) { near(-slope(u => landV(u, y), x) * 100, landE(x, y)[0], 1e-3); near(-slope(u => landV(x, u), y) * 100, landE(x, y)[1], 1e-3); } for (const t of [0.1, 0.3, T1]) { const b = ball(t); near(b.ep + b.ek, 2, 1e-9); } });
test('lines of the pair end on the minus charge, except those that leave the picture', () => { const l = linesOf(-1); const n = f => l.filter(f).length; assert.equal(n(p => Math.hypot(p[0][0] + 5, p[0][1]) < 1), 8); assert.equal(n(p => Math.hypot(p.at(-1)[0] - 5, p.at(-1)[1]) < 1), 8); assert.equal(linesOf(4).length, 40); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
