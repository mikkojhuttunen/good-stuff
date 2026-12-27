import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './radiator.mjs';
import { palette } from './core.mjs';
test('radiator drawings are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, o: { uid: 't' }, add: (...a) => out.push(...a) }; for (const T of [293, 900, 1500]) n.rod(e, { x: 9, y: 9, w: 90, h: 9, T }); n.disc(e, { x: 9, y: 9, r: 9, color: '#ffffff' }); n.bulb(e, { x: 9, y: 9, color: '#ffeeaa' }); n.led(e, { x: 9, y: 9 }); n.figure(e, { x: 9, y: 9, h: 400 }); n.mug(e, { x: 9, y: 9, color: '#ffffff' }); n.rainbow(e, v => v, { y0: 0, y1: 1 }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
test('the false colours go from dark to light', () => { const L = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).reduce((a, b) => a + b); assert.ok(L(n.palette(0)) < L(n.palette(0.5)) && L(n.palette(0.5)) < L(n.palette(1))); assert.equal(n.glow(700), 0); });
