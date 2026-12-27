import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './boiler.mjs';
import { palette } from './core.mjs';
test('drawings of boilers, engines and stores are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, add: (...a) => out.push(...a) }; n.boiler(e, { x: 300, y: 800, t: 1.3 }); n.boiler(e, { x: 300, y: 800, fire: 0 }); n.band(e, [0, 0], [100, 0], 40, P.main); n.band(e, [0, 0], [100, 0], 0, P.main); n.motor(e, { x: 9, y: 9 }); n.tank(e, { x: 9, y: 9, w: 9, h: 9, color: P.main }); n.works(e, { x: 200, y: 300, t: -0.4 }); n.cavern(e, { x: 200, y: 300, w: 90, h: 90, full: 0.4 }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
