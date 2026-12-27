import test from 'node:test';
import assert from 'node:assert/strict';
import { contour } from './board.mjs';
test('contour: a circle from x² + y², every point on the level', () => { const s = contour((x, y) => x * x + y * y, [-2, 2, -2, 2], 1, 40); assert.ok(s.length > 60); for (const p of s.flat()) assert.ok(Math.abs(Math.hypot(...p) - 1) < 0.005); assert.equal(contour(() => 0, [0, 1, 0, 1], 5).length, 0); });
