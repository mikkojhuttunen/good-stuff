import test from 'node:test';
import assert from 'node:assert/strict';
import { palette } from './core.mjs';
import * as n from './nuclei.mjs';
const P = palette('bench');
test('nucleus: the radius follows the cube root and the share of protons is right', () => { const u = n.nucleus(P, { x: 0, y: 0, Z: 92, A: 235 }), h = n.nucleus(P, { x: 0, y: 0, Z: 2, A: 4 }); assert.ok(Math.abs(u.R / h.R - Math.cbrt(235 / 4)) < 1e-9); assert.ok(Math.abs(u.protons / u.drawn - 92 / 235) < 0.02); assert.equal(h.drawn, 4); assert.equal(h.protons, 2); });
test('the same input gives the same picture, without bad numbers', () => { const f = () => n.nucleus(P, { x: 5, y: 5, Z: 92, A: 236, stretch: 0.7, turn: 0.3 }).svg + n.vessel(P, { x: 0, y: 0, rods: 1, hot: 0 }) + n.pipe(P, [[0, 0], [10, 0]]) + n.marks(P, [[0, 0], [100, 0], [100, 50]], { phase: 7 }) + n.burst(P, { x: 1, y: 1 }) + n.caught(P, { x: 1, y: 1 }); assert.equal(f(), f()); assert.doesNotMatch(f(), /NaN|undefined|Infinity/); });
test('marks: spacing along a bent pipe', () => assert.equal((n.marks(P, [[0, 0], [100, 0], [100, 100]], { gap: 50, phase: 10 }).match(/<circle/g) || []).length, 4));
