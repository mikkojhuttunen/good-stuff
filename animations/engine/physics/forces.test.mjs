import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './forces.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
// Independent check: small steps from the forces.
const walk = (T, acc, h = 1e-4) => { let x = 0, v = 0; for (let t = 0; t < T - h / 2; t += h) { const a = acc(t + h / 2, v); const w = v + a * h / 2; v += acc(t + h / 2, w) * h; x += w * h; } return { x, v }; };
test('coast: agrees with steps, keeps its speed without friction, stops with it', () => {
  near(m.coast(4).v, 3, 1e-12); near(m.coast(4).x, 10.5, 1e-12); const r = walk(2, t => (t < 1 ? 3 : -0.2 * m.G)); near(m.coast(2, { mu: 0.2 }).x, r.x, 1e-3); near(m.coast(2, { mu: 0.2 }).v, r.v, 1e-3);
  const s = m.coast(9, { mu: 0.2 }); assert.ok(s.stopped); near(s.v, 0, 1e-12); near(s.x, 1.5 + 9 / (2 * 0.2 * m.G), 1e-12);
});
test('friction: follows the pull, then drops', () => { near(m.frictionAt(3), 3, 0); near(m.stillLimit(), 5.886, 1e-9); near(m.frictionAt(6), 3.924, 1e-9); });
test('braking: work of friction equals the energy, four times at twice the speed', () => { for (const mu of [0.7, 0.1]) near(mu * m.G * m.braking(10, mu), 50, 1e-9); near(m.braking(20, 0.7) / m.braking(10, 0.7), 4, 1e-12); });
test('fall: agrees with steps, force balance at the limit', () => { const r = walk(6, (t, v) => m.G - (m.JUMP.k * v * v) / m.JUMP.m), f = m.fall(6); near(f.v, r.v, 1e-2); near(f.x, r.x, 1e-2); near(m.JUMP.k * m.limit() ** 2, m.JUMP.m * m.G, 1e-9); near(m.shove(60, 1, 60), 1, 0); });
