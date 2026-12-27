import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './grid.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('swing: rests where the turbine power equals pmax sin d, and small swings have the textbook period', () => { const q = g.swing({ pm: () => 0.9, d0: 0.2, tEnd: 20 }); near(q.at(20).d, Math.asin(0.5), 1e-3); const h = 0.01, s = g.swing({ pm: () => 0, d0: h, D: 0, tEnd: 2 }), T = 2 * Math.PI / Math.sqrt((Math.PI * 50 * 1.8) / 6); near(s.at(T).d, h, 1e-5); near(s.at(T / 2).d, -h, 1e-5); });
test('swing: more turbine power than the line can carry loses the grid', () => { const q = g.swing({ pm: () => 1.9, d0: 1.3, tEnd: 3 }); assert.ok(q.at(3).d > Math.PI); });
test('trip: the first slope is dP f0 / 2E, less energy means a lower minimum, fast support helps', () => { const a = g.trip({ E: 280 }), b = g.trip({ E: 120 }), c = g.trip({ E: 120, fast: 300 }); near(a.slope, 0.116, 0.001); near(b.slope, 0.271, 0.001); near((50 - b.at(0.1).f) / 0.1, b.slope, 0.005); assert.ok(b.low < c.low && c.low < a.low + 0.01); assert.ok(b.low > 49); near(a.at(30).f, b.at(30).f, 0.05); });
test('ac: the mean of the power is cos phi of the largest', () => { for (const phi of [0, 0.6, Math.PI / 2]) { const q = g.ac(phi); let s = 0; for (let i = 0; i < 1000; i++) s += q.p((2 * Math.PI * i) / 1000) / 1000; near(s, q.mean, 1e-9); } });
test('figures: Piiparinmaki adds up to 211 MW and new turbines are about 6.5 MW', () => { const F = g.FINLAND; near(F.piiparinmaki.reduce((s, [n, p]) => s + n * p, 0), 211.4, 1e-9); near(F.new2025.mw / F.new2025.turbines, 6.47, 0.01); near(F.wind / F.turbines, 4.71, 0.01); });
