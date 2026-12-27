import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from './engines.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('Carnot limit and heat pump are each other backwards', () => { near(p.carnot(540, 30), 0.627, 0.001); near(p.carnot(90, 30), 0.165, 0.001); near(p.carnot(100, 0), 100 / 373.15, 1e-9); near(p.pumpLimit(10, 80) * p.carnot(80, 10), 1, 1e-12); near(p.pumpLimit(10, 80), 5.04, 0.01); });
test('the hurried engine gives most power at one minus the root', () => { let top = [0, 0]; for (let e = 0.001; e < 0.627; e += 0.0005) { const h = p.hurried(e, 540, 30); near((h.Tc - p.K(30)) / h.heat, 1 - e, 1e-9); if (h.power > top[1]) top = [e, h.power]; } near(top[0], p.bestPower(540, 30), 0.001); near(top[0], 0.39, 0.002); near(p.hurried(p.carnot(540, 30), 540, 30).power, 0, 1e-9); });
test('plants keep the energy, and district heat costs a little electricity', () => { for (const c of [30, 90]) { const q = p.plant(c); near(q.power + q.chimney + q.rest, 1, 1e-12); } near(p.plant(30).power, 0.406, 0.001); near(p.plant(90).power, 0.358, 0.001); });
test('the rock store and cooling of tanks', () => { near(p.drop(p.STORE), 73, 1); near(p.filling(p.STORE), 31, 0.5); near(p.coolingDays(10) / p.coolingDays(1), 10, 1e-9); near(p.coolingDays(1), 20, 0.5); });
test('common motion is lost and energy is kept', () => { const g = p.scatter(); near(g.energy, 1, 1e-9); near(g.common[0], 1, 1e-9); assert.ok(g.common.slice(-300).reduce((a, b) => a + b, 0) / 300 < 0.12); });
