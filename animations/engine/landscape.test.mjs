import test from 'node:test';
import assert from 'node:assert/strict';
import { valley, ring } from './landscape.mjs';
import { palette } from './core.mjs';
test('landscape and ring draw clean; the ball is there only when asked', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p), v = { x: 0, y: 0, w: 100, h: 50, f: u => u * u, lim: [-1, 1], range: [0, 1] }; for (const s of [valley(P, { ...v, at: 0.3 }), ring(P, { x: 0, y: 0, r: 90, color: P.main })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); assert.doesNotMatch(valley(P, v), /circle/); } });
