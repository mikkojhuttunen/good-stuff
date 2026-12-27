import test from 'node:test';
import assert from 'node:assert/strict';
import { dot, size, between, work, flux, speedAfter, along } from './work.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('dot product: components and angle agree, right angle gives zero', () => { near(dot([4, 1], [2, 3]), 11, 0); near(size([4, 1]) * size([2, 3]) * Math.cos((between([4, 1], [2, 3]) * Math.PI) / 180), 11, 1e-9); near(between([4, 1], [-1, 4]), 90, 1e-9); });
test('work and flux', () => { near(work(50, 10, 30), 433.01, 0.01); near(work(50, 10, 90), 0, 1e-12); near(work(35, 10, 180), -350, 1e-9); near(flux(0.5, 0.04, 60), 0.01, 1e-12); near(speedAfter(0.5 * 40 * 9, 40), 3, 1e-12); });
test('work of a constant force does not depend on the path, the length does', () => { const n = 400, line = Array.from({ length: n + 1 }, (_, i) => [(9 * i) / n, (5 * i) / n]), wave = line.map(([x, y], i) => [x, y + 1.4 * Math.sin((3 * Math.PI * i) / n)]), a = along(line, [0, -400]).at(-1), b = along(wave, [0, -400]).at(-1); near(a.W, -2000, 1e-6); near(b.W, a.W, 1e-6); assert.ok(b.L > a.L * 1.1); });
