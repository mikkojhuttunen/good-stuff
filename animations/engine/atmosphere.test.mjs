import test from 'node:test';
import assert from 'node:assert/strict';
import { ground, airLayer, beam, molecule } from './atmosphere.mjs';
import { palette } from './core.mjs';
test('ground, air, arrows and molecules draw clean in light and dark', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p); for (const s of [ground(P, { x: 0, y: 0, w: 500, ice: 0.4 }), ground(P, { x: 0, y: 0, w: 500 }), airLayer(P, { x: 0, y: 0, w: 9, h: 9, op: 0 }), beam(P, { x: 0, y1: 100, y2: 0, value: 238, color: P.main, wavy: true }), molecule(P, { kind: 'CO2', x: 0, y: 0, bend: 40 }), molecule(P, { kind: 'N2', x: 0, y: 0, stretch: 9 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); assert.equal(beam(P, { x: 0, y1: 100, y2: 0, value: 0, color: P.main }), ''); } });
