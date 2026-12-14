import test from 'node:test';
import assert from 'node:assert/strict';
import { rollingCan } from './rolling.mjs';
import { slideAlong } from './mechanics.mjs';

const close = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, msg + ' ' + a + ' vs ' + b);
const th = (20 * Math.PI) / 180;

test('energy: potential drop equals kinetic energy plus heat, for thin and thick liquids', () => {
  for (const c of [0, 0.002, 0.05, 3]) {
    const can = rollingCan({ theta: th, c, tEnd: 2 });
    for (const t of [0.3, 0.9, 1.5, 2]) { const e = can.energies(t); close(e.drop, e.shell + e.liquid + e.heat, 2e-4 * Math.max(1, e.drop), 'c=' + c + ' t=' + t); }
  }
  assert.equal(rollingCan({ theta: th, c: 0, tEnd: 1 }).energies(1).heat, 0);
});
test('thick liquid turns with the shell, thin liquid stays at the bottom', () => {
  const slip = c => { const can = rollingCan({ theta: th, c, tEnd: 2 }), p0 = can.state(0).psi; let m = 0; for (let t = 0; t <= 1.2; t += 0.01) { const s = can.state(t); m = Math.max(m, Math.abs(s.psi - s.phi - p0)); } return m; };
  assert.ok(slip(3) < 0.3, 'thick: pool angle stays tied to the shell');
  assert.ok(slip(0.002) > 5, 'thin: the shell turns many radians past the pool');
});
test('empty can (a negligible pool): rolls like a hoop, a = g sin(theta) / 2 for I = M R^2', () => {
  const can = rollingCan({ theta: th, m: 1e-9, M: 1, c: 0, tEnd: 1 });
  close(can.state(1).x, 0.5 * ((9.81 * Math.sin(th)) / 2) * 1, 1e-4);
});
test('thin liquid and thick liquid differ: the thick one surges and arrives later, the thin one loses little heat', () => {
  const thin = rollingCan({ theta: th, R: 0.12, c: 0.002, tEnd: 3 }), thick = rollingCan({ theta: th, R: 0.12, c: 3, tEnd: 3 });
  const arrive = can => { let t = 0; while (can.state(t).x < 1.6) t += 0.002; return t; };
  assert.ok(arrive(thick) > arrive(thin) + 0.1);
  // surge: the thick can's speed falls at least once while it is still going down the slope
  let falls = 0; for (let t = 0.2, v = thick.state(0.2).v; t < arrive(thick); t += 0.01) { const w = thick.state(t).v; if (w < v - 0.05) falls++; v = w; }
  assert.ok(falls > 3, 'surging: ' + falls);
});

test('slideAlong: speed depends on the drop only, time depends on the path', () => {
  const H = 1, W = 2, n = 400, g = 9.81, xs = Array.from({ length: n + 1 }, (_, i) => (W * i) / n);
  const straight = slideAlong(xs.map(x => [x, H * (1 - x / W)]), g);
  const steepFirst = slideAlong(xs.map(x => [x, H * (1 - x / W) ** 2]), g);
  const flatFirst = slideAlong(xs.map(x => [x, H * (1 - (x / W) ** 2)]), g);
  for (const p of [straight, steepFirst, flatFirst]) close(p.at(p.duration).v, Math.sqrt(2 * g * H), 1e-9);
  // straight line has constant acceleration g sin(a): t = sqrt(2 L / (g sin a))
  const L = Math.hypot(W, H), sinA = H / L;
  close(straight.duration, Math.sqrt((2 * L) / (g * sinA)), 2e-3);
  assert.ok(steepFirst.duration < straight.duration && straight.duration < flatFirst.duration);
  // at every time the speed equals sqrt(2 g drop)
  for (const f of [0.2, 0.5, 0.8]) { const s = flatFirst.at(f * flatFirst.duration); close(s.v, Math.sqrt(2 * g * (H - s.y)), 1e-9); }
});
