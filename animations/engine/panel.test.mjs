import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './panel.mjs';
import { palette } from './core.mjs';
test('drawings of solar cells are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, add: (...a) => out.push(...a) }; n.panel(e, { x: 9, y: 9, w: 99, h: 60, skew: 20 }); n.sun(e, 99, 99); assert.equal(n.bands(e, { x: 9, y: 500, w: 99, unit: 100, E: 1.12 }), 388); n.hole(e, 9, 9); assert.equal(n.layers(e, { x: 9, y: 9, w: 99, parts: [{ h: 30, color: P.main }, { h: 40, color: P.accent }] }), 79); for (const way of [-1, 0, 1]) n.bridge(e, { x: 300, y: 300, way }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
