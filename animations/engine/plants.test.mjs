import test from 'node:test';
import assert from 'node:assert/strict';
import { hydro, tube, drift, silo, house } from './plants.mjs';
import { palette } from './core.mjs';
test('plant drawings are clean in light and dark, and the water moves', () => { for (const n of ['bench', 'nightlab']) { const P = palette(n), a = hydro(P, { x: 440, y: 720 }), b = hydro(P, { x: 440, y: 720, phase: 30 }); assert.notEqual(a.svg, b.svg); for (const s of [a.svg, hydro(P, { x: 440, y: 720, drop: 107, flow: 0.3 }).svg, silo(P, { x: 90, y: 300, warm: 0.5 }), house(P, { x: 90, y: 90, warm: 1 }), tube(P, { x: 500, y: 500, rad: () => 90 }), drift(P, { place: u => 100 + 200 * u, y: 300, rad: () => 80 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
