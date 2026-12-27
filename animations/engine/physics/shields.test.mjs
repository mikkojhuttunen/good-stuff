import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from './shields.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('half-value layers of caesium gamma rays and of X-rays', () => { near(p.half('lead', 0.662), 0.55, 0.01); near(p.half('aluminium', 0.662), 3.4, 0.05); near(p.half('tissue', 0.662), 7.7, 0.05); near(p.mu('lead', 0.06), 57, 0.1); near(p.through([['lead', 10 * p.half('lead', 0.662)]], 0.662), 1 / 1024, 1e-9); });
test('ranges of charged particles', () => { near(p.alphaRange(5.49), 4.1, 0.05); let s = 0; const n = 4000, R = p.alphaRange(5.49); for (let i = 0; i < n; i++) s += (p.alphaLoss(5.49, (R * i) / n, R / n) * R) / n; near(s, 5.49, 1e-6); assert.ok(p.alphaLoss(5.49, R - 0.4) > 1.8 * p.alphaLoss(5.49, 0)); near(p.betaRange(1), 0.412, 1e-9); near(p.betaRange(1.17) / p.DENSITY.aluminium, 0.186, 0.005); });
test('photons stop where the exponential law says', () => { const d = p.stops(20000, 'lead', 0.662, 5); near(d.filter(x => x > 1).length / 20000, p.through([['lead', 1]], 0.662), 0.01); });
test('the smoothed curve of an alpha particle keeps the energy and has its top near the end', () => { let sum = 0, top = [0, 0]; for (let x = -1; x < 5.5; x += 0.01) { const l = p.alphaCurve(5.49, x); if (x > 0) sum += l * 0.01; if (l > top[1]) top = [x, l]; } near(sum, 5.49, 0.06); near(top[0], 3.85, 0.1); near(top[1], 2.2, 0.1); });
