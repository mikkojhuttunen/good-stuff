import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './refraction.mjs';
import { palette } from './core.mjs';
test('refraction drawings are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, add: (...a) => out.push(...a) }; n.ray(e, [[0, 0], [90, 90], [300, 90]]); n.slab(e, { x1: 0, x2: 9, y1: 0, y2: 9 }); n.halfDisc(e, { x: 9, y: 9, r: 5 }); n.normal(e, { x: 9, y: 9 }); n.crests(e, { x: 500, y: 500, a: 45, b: 28, front: 200 }); n.fibre(e, { x1: 0, x2: 900, y: 100 }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
test('a zigzag stays between the walls and keeps its slope', () => { const p = n.zigzag({ x1: 0, x2: 1000, y: 50, half: 40, slope: 0.25 }); for (const [, y] of p) assert.ok(Math.abs(y - 50) <= 40 + 1e-9); for (let i = 1; i < p.length; i++) assert.ok(Math.abs(Math.abs((p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0])) - 0.25) < 1e-9); assert.deepEqual(n.along([[0, 0], [10, 0], [10, 10]], 15), [[0, 0], [10, 0], [10, 5]]); });
