import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './network.mjs';
import { palette } from './core.mjs';
test('network drawings are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, o: { text: true, uid: 't', width: 1920 }, add: (...a) => out.push(...a) }; n.wire(e, [[0, 0], [9, 9]]); n.disc(e, 9, 9); n.disc(e, 9, 9, 'V'); n.disc(e, 9, 9, 'X'); n.hall(e, { x: 200, y: 300 }); n.cell(e, 9, 9); n.coreFlux(e, { x: 0, y: 0, w: 400, h: 300, phi: 0.7 }); n.stackOf(e, { x: 0, y: 0, w: 300, h: 300, n: 4 }); out.push(n.rings(P, { x: 1, y: 1 }), n.span(P, { x1: 0, x2: 500, y: 300 })); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); const before = out.length; n.coreFlux(e, { x: 0, y: 0, w: 400, h: 300, phi: 0 }); assert.equal(out.length, before); } });
