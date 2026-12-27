import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './cosmos.mjs';
import { palette } from './core.mjs';
test('drawings of space are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, add: (...a) => out.push(...a) }; n.mesh(e, { x: 200, y: 500, cell: 80, x0: 100, x1: 900, y0: 300, y1: 700 }); n.wave(e, 200, 500, 400); n.spiral(e, 300, 300); for (const a of [0.01, 0.5, 1.7]) n.field(e, { x0: 100, x1: 900, y0: 300, y1: 700, a }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
