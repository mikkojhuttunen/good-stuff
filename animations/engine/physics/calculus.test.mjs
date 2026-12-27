import test from 'node:test';
import assert from 'node:assert/strict';
import { slope, secant, riemann, integral, partials, rms } from './calculus.mjs';
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), f = x => x * x;
test('slopes', () => { near(slope(f, 1), 2); near(slope(Math.sin, 0.7), Math.cos(0.7)); near(secant(f, 1, 0.5), 2.5); });
test('Riemann sums of x^2 on [0, 2]', () => { near(riemann(f, 0, 2, 4).sum, 1.75); near(riemann(f, 0, 2, 4, 'right').sum, 3.75); near(riemann(f, 0, 2, 2000, 'mid').sum, 8 / 3, 1e-5); assert.equal(riemann(f, 0, 2, 8).strips.length, 8); });
test('integral undoes the derivative', () => { near(integral(f, 0, 2), 8 / 3, 1e-9); near(integral(Math.sin, 0, Math.PI), 2, 1e-7); near(slope(x => integral(u => 2 * u, 0, x), 1.3), 2.6); });
test('partial derivatives', () => { const [a, b] = partials((x, y) => 4 - x * x - (y * y) / 2, 1, 1); near(a, -2); near(b, -1); });
test('rms of a sine is the peak over the square root of two; of a constant, the constant', () => { near(rms(x => 325 * Math.sin(x), 0, 2 * Math.PI), 325 / Math.SQRT2, 1e-6); near(rms(() => 7, 0, 3), 7); });
