import test from 'node:test';
import assert from 'node:assert/strict';
import { alternating, battery, single, threePhase, sheets, costs, best } from './transmission.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), q = { U: 6, N1: 600, N2: 300 };
test('the voltage of each turn is the rate of change of the flux', () => { for (const [f, t] of [[alternating, 0.0031], [alternating, 0.012], [battery, 0.001], [battery, 0.007]]) { const h = 1e-7, d = (f(q, t + h).flux - f(q, t - h).flux) / (2 * h); near(f(q, t).u2, 300 * d, 1e-4); } near(alternating(q, 0.005).u1, 8.485, 1e-3); near(battery(q, 0.05).u2, 0, 1e-4); });
test('ten times the voltage, a hundredth of the loss', () => { const a = single({ P: 1e4, U: 230, R: 1 }), b = single({ P: 1e4, U: 2300, R: 1 }); near(a.I, 43.48, 0.01); near(a.loss, 1890, 1); near(a.loss / b.loss, 100, 1e-9); const c = threePhase({ P: 1e8, U: 4e5, R: 2 }); near(c.I, 144.3, 0.1); near(c.share, 0.00125, 1e-5); near(threePhase({ P: 1e8, U: 2e4, R: 2 }).share, 0.5, 1e-9); near(sheets(4), 1 / 16, 0); });
test('the cheapest voltage is where the slope of the cost is zero', () => { for (const P of [100, 800]) { const U = best({ P }), f = u => costs({ P }, u).sum; assert.ok(f(U) < f(U * 1.02) && f(U) < f(U * 0.98)); } near(best({ P: 800 }), 440, 1e-9); near(costs({ P: 100 }, 110).sum, 1, 1e-12); });
