import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, transient, at, netFlows, resistorBands } from './circuits.mjs';
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
const bat = (emf, r = 0) => ({ id: 'B', type: 'battery', a: 'm', b: 'p', emf, r }), R = (id, a, b, R) => ({ id, type: 'resistor', a, b, R });

test('Ohm and internal resistance', () => { const s = solve([bat(9, 1), R('R', 'p', 'm', 17)]); near(s.I.R, 0.5); near(s.I.B, 0.5); near(s.U.R, 8.5); near(s.V.p, 8.5); });
test('series: one current, voltages add up', () => { const s = solve([bat(12), R('1', 'p', 'x', 2), R('2', 'x', 'm', 4)]); near(s.I['1'], 2); near(s.I['2'], 2); near(s.U['1'] + s.U['2'], 12); });
test('parallel: one voltage, currents add up', () => { const s = solve([bat(12), R('1', 'p', 'm', 6), R('2', 'p', 'm', 4)]); near(s.I['1'], 2); near(s.I['2'], 3); near(s.I.B, 5); });
test('unbalanced Wheatstone bridge against the mesh result', () => {
  const s = solve([bat(10), R('1', 'p', 'x', 1), R('2', 'x', 'm', 2), R('3', 'p', 'y', 2), R('4', 'y', 'm', 1), R('5', 'x', 'y', 3)]);
  // by symmetry Vx + Vy = 10 and (10 - Vx)/1 = Vx/2 + (Vx - Vy)/3
  const Vx = (10 + 10 / 3) / (1 + 0.5 + 2 / 3); near(s.V.x, Vx); near(s.V.y, 10 - Vx); near(s.I['5'], (2 * Vx - 10) / 3);
});
test('energy is conserved: the powers of all parts add up to zero', () => { const s = solve([bat(9, 0.5), R('1', 'p', 'x', 3), R('2', 'x', 'm', 5), R('3', 'x', 'm', 8)]); near(Object.values(s.P).reduce((a, b) => a + b, 0), 0); });
test('two batteries: charging pushes current backwards through the weaker one', () => { const s = solve([bat(14, 0.5), { id: 'A', type: 'battery', a: 'm', b: 'q', emf: 12, r: 0.5 }, R('R', 'p', 'q', 1)]); near(s.I.R, 1); near(s.I.A, -1); });
test('switch, fuse, meters', () => {
  const c = closed => solve([bat(6), { id: 'S', type: 'switch', a: 'p', b: 'x', closed }, { id: 'A', type: 'ammeter', a: 'x', b: 'y' }, R('R', 'y', 'm', 3), { id: 'V', type: 'voltmeter', a: 'y', b: 'm' }]);
  near(c(true).I.A, 2); near(c(true).U.V, 6); near(c(true).I.V, 0); near(c(false).I.A, 0); near(c(false).U.S, 6);
});
test('diode and LED conduct one way only', () => {
  const s = (a, b) => solve([bat(5), R('R', 'p', 'x', 145), { id: 'D', type: 'led', a, b }]);
  near(s('x', 'm').I.D, 3 / 150); near(s('m', 'x').I.D, 0);
  assert.equal(solve([bat(1.5), R('R', 'p', 'x', 100), { id: 'D', type: 'led', a: 'x', b: 'm' }]).I.D, 0);
});
test('a short-circuited ideal battery is an error; an internal resistance limits the current', () => {
  assert.throws(() => solve([bat(9), { id: 'W', type: 'battery', a: 'm', b: 'p', emf: 3 }])); near(solve([bat(9, 0.5), { id: 'S', type: 'switch', a: 'p', b: 'm', closed: true }]).I.S, 18);
});
test('RC charging follows 1 - exp(-t/RC); the charge is CU; half of the work is stored', () => {
  const E = 10, r = 100, C = 1e-3, sol = transient([bat(E), R('R', 'p', 'x', r), { id: 'C', type: 'capacitor', a: 'x', b: 'm', C }], { tEnd: 1, dt: 0.001 });
  for (const t of [0, 0.05, 0.1, 0.37, 1]) { const s = at(sol, t); near(s.uc.C, E * (1 - Math.exp(-t / 0.1)), 1e-4); near(s.I.R, (E / r) * Math.exp(-t / 0.1), 1e-5); }
  near(at(sol, 1).q.C, C * E, 1e-6); near(E * at(sol, 1).q.B, 2 * 0.5 * C * E * E, 1e-5);
});
test('a fuse blows when the current goes over its limit and stays blown', () => {
  const sol = transient([bat(12), { id: 'F', type: 'fuse', a: 'p', b: 'x', limit: 2 }, R('R', 'x', 'm', 5)], { tEnd: 1, dt: 0.1 }); near(at(sol, 0.5).I.R, 0); assert.ok(at(sol, 0.5).blown.F);
});
test('wire currents obey Kirchhoff at every point', () => { const f = netFlows(4, [[0, 1], [1, 2], [1, 3]], [5, 0, -2, -3]); near(f[0], 5); near(f[1], 2); near(f[2], 3); });
test('resistor colours', () => {
  assert.deepEqual(resistorBands(4700), ['yellow', 'violet', 'red', 'gold']); assert.deepEqual(resistorBands(10), ['brown', 'black', 'black', 'gold']);
  assert.deepEqual(resistorBands(6), ['blue', 'black', 'gold', 'gold']); assert.throws(() => resistorBands(0));
});
