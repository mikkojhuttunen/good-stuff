import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './grid.mjs';
import { palette } from './core.mjs';
test('grid drawings are clean in light and dark and turn', () => { for (const n of ['bench', 'nightlab']) { const P = palette(n); for (const s of [g.turbine(P, { x: 100, y: 400 }), g.plant(P, { x: 200, y: 300 }), g.pylon(P, { x: 50, y: 300 }), g.wheel(P, { x: 100, y: 100, r: 80 }), g.hand(P, { x: 0, y: 0, r: 90, angle: 1 }), g.spring(P, [0, 0], [100, 0]), g.box(P, { x: 50, y: 50, w: 40, h: 20 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); assert.notEqual(g.turbine(P, { x: 0, y: 0 }), g.turbine(P, { x: 0, y: 0, angle: 0.5 })); } });
