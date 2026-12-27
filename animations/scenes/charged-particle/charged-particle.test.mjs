import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './charged-particle.mjs';
import { PITCH, V, B, Q, MP, fly, spiral } from './setup.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  near(at('force', 1).F, 16, 0.05); near(at('force', 2).F, 0); near(at('force', 3).F, -16, 0.05); near(at('force', 4).F, 16, 0.05); near(at('circle', 2).ph, 2 * Math.PI); near(at('circle', 2).r2, 2 * at('circle', 2).r); near(at('circle', 3).T, at('circle', 2).T / 2, 1e-15); near(at('circle', 3).r, at('circle', 2).r / 2);
  near(at('selector', 0).v, 1e6); const q = at('selector', 4); near(q.ends[1], 0); assert.ok(q.ends[2] > 1 && q.ends[0] < -1 && q.reach.every(x => x >= 23)); near(at('helix', 0).step[1], 33, 0.3); near(at('helix', 0).step[2], 57, 0.3);
  assert.deepEqual([0, 1, 2, 3, 4].map(i => at('cyclotron', i).pushes), [0, 1, 3, 6, 8]); near(at('cyclotron', 4).E, 1000); near(at('cyclotron', 0).half, 33, 0.3); [4, 38, 90].forEach((v, i) => near(at('late', i).lag, v, 0.5)); near(at('late', 3).T, 1.21, 0.005); near(at('late', 4).E, 8.6, 0.1); assert.equal(at('late', 4).pushes, 91);
});
test('the drawn spiral is the computed flight, also in the sense of rotation', () => {
  for (const g of PITCH) { const c = (g.a * Math.PI) / 180, n = 2000, p = fly({ m: MP, q: Q, B: [B, 0, 0], r: [0, g.r, 0], v: [V * Math.cos(c), 0, -V * Math.sin(c)], dt: g.T / n, n }); for (const j of [250, 700, 1500, 2000]) spiral(g, (2 * Math.PI * j) / n).forEach((x, i) => near(p[j].r[i], x, 1e-4)); }
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
