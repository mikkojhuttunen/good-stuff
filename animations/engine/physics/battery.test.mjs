import test from 'node:test';
import assert from 'node:assert/strict';
import { emf, terminal, chargingCurrent, charge, pack } from './battery.mjs';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), cell = { capacity: 5, r: 0.04, I: 5, Iend: 0.25 };
test('emf rises all the way, 3.0 to 4.2 V, straight above 80 %', () => { near(emf(0), 3); near(emf(1), 4.2); near(emf(0.5), 3.7); near(emf(0.9), 4.1); for (let i = 0; i < 400; i++) assert.ok(emf((i + 1) / 400) > emf(i / 400)); });
test('inner resistance: a loaded cell shows less, a charged one more; no current when the voltages are equal', () => { near(terminal(3.7, 0.04, 10), 3.3); near(terminal(3.7, 0.04, -5), 3.9); assert.equal(chargingCurrent(3.7, 3.7, 0.04), 0); near(chargingCurrent(3.9, 3.7, 0.04), 5); });
test('charging: constant current to 80 % in 48 min, then the current falls exponentially', () => {
  const c = charge(cell); near(c.tCV / 60, 48, 0.1); near(c.at(c.tCV).s, 0.8, 1e-3); near(c.at(600).I, 5); assert.ok(c.at(c.tCV - 60).U < 4.2); const tau = (0.04 * 5 * 3600) / (0.2 / 0.2);   // r Q / slope of emf
  near(tau, 720); near(c.at(c.tCV + tau).I, 5 / Math.E, 0.02); near(c.at(c.tCV + 600).U, 4.2); near(c.tEnd - c.tCV, tau * Math.log(20), 10);
  let q = 0; for (let t = 0; t < c.tEnd; t += 10) q += c.at(t + 5).I * 10; near(q / 18000, c.at(c.tEnd).s, 1e-3); near(c.timeTo(0.4) / 60, 24, 0.05);
});
test('twice the inner resistance: the limit is met earlier and charging takes longer', () => { const a = charge(cell), b = charge({ ...cell, r: 0.08 }); assert.ok(b.tCV < a.tCV && b.tEnd > a.tEnd && b.timeTo(0.8) > a.timeTo(0.8)); near(emf(b.at(b.tCV).s), 3.8, 2e-3); });
test('pack: energy depends only on the number of cells', () => { const c = { U: 3.7, capacity: 5 }, E = (s, p) => pack({ cell: c, series: s, parallel: p }).energy; near(E(4, 1), 74, 1e-9); near(E(1, 4), 74, 1e-9); near(E(2, 2), 74, 1e-9); const v = pack({ cell: c, series: 100, parallel: 35 }); near(v.energy, 64750, 1e-6); assert.equal(v.cells, 3500); });
