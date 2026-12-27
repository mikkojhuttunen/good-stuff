import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './ballboard.mjs';
import { palette } from './core.mjs';
test('ball board drawings are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, add: (...a) => out.push(...a) }, g = { x: 100, y: 50, n: 4, dx: 40, dy: 30 }; n.pegs(e, g); n.ball(e, n.place(g, [0, 1, 1, 0], 2.4)); n.bins(e, { ...g, h: 30 }); n.bars(e, v => v, [[1, 2], [2, 0]]); n.crowd(e, { x: 0, y: 0, cols: 3, gap: 9, r: 3, list: [1, 0, 1, 1] }); n.counter(e, { x: 200, y: 200, on: 0.5 }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
test('a ball ends in the bin that its path tells', () => { const g = { x: 0, y: 0, n: 4, dx: 40, dy: 30 }; assert.equal(n.place(g, [1, 1, 0, 1], 4)[0], (3 - 2) * 40); assert.equal(n.place(g, [0, 0, 0, 0], 4)[0], -80); for (let t = 0.1; t < 4; t += 0.1) { const a = n.place(g, [1, 0, 1, 0], t), b = n.place(g, [1, 0, 1, 0], t + 0.01); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 2); } });
