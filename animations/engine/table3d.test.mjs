import test from 'node:test';
import assert from 'node:assert/strict';
import { camera, fitScale, hull, aim, laser, mirror, alongPaths, scene, tableTop, BEAM } from './table3d.mjs';
import { trace } from './physics/optics/raytrace.mjs';
import { palette } from './core.mjs';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b);

test('el = 90 is a plan view: x right, y up, height does not matter', () => {
  const c = camera({ az: 0, el: 90, scale: 2, at: [100, 100] });
  for (const z of [0, 50]) { const p = c.p([10, 5, z]); near(p[0], 120); near(p[1], 90); }
});
test('from the side, height goes up on the page and nearer points lie lower', () => {
  const c = camera({ az: 20, el: 35 });
  assert.ok(c.p([0, 0, 10])[1] < c.p([0, 0, 0])[1]); assert.ok(c.p([0, 50, 0])[1] < c.p([0, 0, 0])[1]); assert.ok(c.far([0, 50]) > c.far([0, 0]));
});
test('fitScale keeps the table inside the box', () => {
  for (const [az, el] of [[0, 90], [14, 60], [28, 36]]) {
    const c = camera({ az, el, scale: fitScale({ az, el }, 520, 380, 1600, 700), at: [0, 0] }), q = [0, 520].flatMap(x => [0, 380].flatMap(y => [-14, 0].map(z => c.p([x, y, z]))));
    for (const [i, max] of [[0, 1600], [1, 700]]) { const v = q.map(p => p[i]); assert.ok(Math.max(...v) - Math.min(...v) <= max + 1e-6); }
  }
});
test('hull drops inner points', () => assert.equal(hull([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1]]).length, 4));
test('aim: a traced beam really reaches the target, for several directions', () => {
  for (const to of [[340, 320], [200, 300], [100, 250], [420, -200]]) {
    const m = [340, 80], src = laser({ at: [130, 80] }), [p] = trace([src.ray], mirror({ at: m, a: aim([130, 80], m, to) }).surfaces), l = Math.hypot(to[0] - m[0], to[1] - m[1]);
    near(p.d[0], (to[0] - m[0]) / l); near(p.d[1], (to[1] - m[1]) / l);
  }
});
test('alongPaths follows a folded path', () => {
  const path = { born: 0, pts: [[0, 0], [10, 0], [10, 10]], Is: [1, 0.5, 0.5] };
  assert.deepEqual(alongPaths([path], 4), [{ p: [4, 0], I: 1 }]); assert.deepEqual(alongPaths([path], 13), [{ p: [10, 3], I: 0.5 }]);
  assert.deepEqual(alongPaths([path], 21), []); assert.deepEqual(alongPaths([{ ...path, born: 5 }], 4), []);
});
test('drawing is deterministic and has no bad numbers', () => {
  const P = palette('bench'), src = laser({ at: [130, 80] }), draw = () => { const c = camera(); return tableTop(c, P, 520, 380) + scene(c, P, [src], trace([src.ray], src.surfaces)); };
  assert.equal(draw(), draw()); assert.doesNotMatch(draw(), /NaN|undefined|Infinity/); assert.ok(BEAM > 0);
});
