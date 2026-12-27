import test from 'node:test';
import assert from 'node:assert/strict';
import { K, EPS0, coulomb, field, potential, fieldLine, lines, zeroPoint, strips } from './electrostatics.mjs';
const rel = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e * Math.max(Math.abs(b), 1e-300), a + ' vs ' + b);
test('Coulomb: a quarter at twice the distance, sign tells push or pull; EPS0', () => { rel(coulomb(1e-9, 1e-9, 0.2) * 4, coulomb(1e-9, 1e-9, 0.1)); assert.ok(coulomb(1e-9, -1e-9, 1) < 0); rel(EPS0, 8.8541878e-12, 1e-6); });
test('field is force per charge and minus the slope of the potential', () => {
  const c = [{ q: 2e-9, x: 0, y: 0 }, { q: -5e-9, x: 0.3, y: 0.1 }], p = [0.1, 0.17], h = 1e-6, E = field(c, p); rel(field([c[0]], [0.1, 0])[0], coulomb(2e-9, 1, 0.1));
  rel(E[0], -(potential(c, [p[0] + h, p[1]]) - potential(c, [p[0] - h, p[1]])) / (2 * h), 1e-6); rel(E[1], -(potential(c, [p[0], p[1] + h]) - potential(c, [p[0], p[1] - h])) / (2 * h), 1e-6);
});
test('zero point: the field vanishes there; four times the charge moves it to a third', () => { const x = zeroPoint(1e-9, 4e-9, 0.3); rel(x, 0.1); const E = field([{ q: 1e-9, x: 0, y: 0 }, { q: 4e-9, x: 0.3, y: 0 }], [x, 0]); assert.ok(Math.abs(E[0]) < 1e-6 * K * 1e-9 / 0.01); });
test('lines of a pair run from plus to minus; their number follows the charge', () => {
  const c = [{ q: 1e-9, x: -0.05, y: 0 }, { q: -1e-9, x: 0.05, y: 0 }], o = { step: 0.001, rStop: 0.004, box: [-1, 1, -1, 1], max: 6000 }, l = fieldLine(c, [-0.045, 0.002], o), end = l.at(-1); assert.ok(Math.hypot(end[0] - 0.05, end[1]) < 0.006);
  assert.equal(lines([{ q: 1e-9, x: 0, y: 0 }, { q: 2e-9, x: 1, y: 0 }], { unit: 1e-9, perUnit: 8, r0: 0.01, step: 0.01, rStop: 0.01, max: 5 }).length, 24);
});
test('strips on the middle line: the same as the field in the plane, and voltage / gap is its average', () => {
  for (const d of [0.01, 0.06, 0.1]) { const s = strips({ sigma: 1e-6, w: 0.1, d }), n = 4000; let sum = 0; for (let i = 0; i < n; i++) sum += s.between((i + 0.5) / n); rel(sum / n, s.mean(), 1e-6); rel(s.between(0.5), s.centre(), 1e-9); rel(-s.field([0, d / 2 - 0.3 * d])[1], s.between(0.3), 1e-9); }
});
test('charged strips: the closed form in the middle, the ideal value for wide strips, and no curl', () => {
  const s = strips({ sigma: 1e-6, w: 0.1, d: 0.04 }), E = s.field([0, 0]); rel(-E[1], s.centre(), 1e-9); assert.ok(Math.abs(E[0]) < 1e-6); rel(strips({ sigma: 1e-6, w: 10, d: 0.01 }).centre(), 1e-6 / EPS0, 2e-3); rel(strips({ sigma: 1, w: 1, d: 1 }).centre() / strips({ sigma: 1, w: 1, d: 1 }).ideal, 0.5);
  const h = 1e-6, p = [0.047, 0.013], f = s.field, div = (f([p[0] + h, p[1]])[0] - f([p[0] - h, p[1]])[0] + f([p[0], p[1] + h])[1] - f([p[0], p[1] - h])[1]) / (2 * h), curl = (f([p[0] + h, p[1]])[1] - f([p[0] - h, p[1]])[1] - f([p[0], p[1] + h])[0] + f([p[0], p[1] - h])[0]) / (2 * h); assert.ok(Math.abs(div) < 1 && Math.abs(curl) < 1, div + ' ' + curl);
});
