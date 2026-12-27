import test from 'node:test';
import assert from 'node:assert/strict';
import { ladder, photon, strip, electron, nmX, colourOf, VISIBLE } from './levels.mjs';
import { palette, BASE } from './core.mjs';
const o = { ...BASE, palette: 'bench', style: 'plain' };
test('levels, photons and strips draw clean in light and dark', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p), L = ladder(P, o, { x: 0, y: 100, w: 300, h: 600, lim: [-4, 0], list: [{ E: -3.4, label: 'n = 2' }, { E: 0, dash: true }] }); assert.equal(L.at(0), 100); assert.equal(L.at(-4), 700); for (const s of [L.svg, photon(P, { x: 0, y: 0, nm: 656 }), photon(P, { x: 0, y: 0, nm: 122, dir: -1 }), strip(P, { x: 0, y: 0, w: 100, h: 20, lines: [500, { nm: 600, op: 0.5 }] }), strip(P, { x: 0, y: 0, w: 100, h: 20, lines: [500], mode: 'absorption' }), electron(P, { x: 0, y: 0 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); assert.equal(colourOf(P, 122), P.ink); assert.notEqual(colourOf(P, 656), P.ink); } });
test('wavelength scale: red is right of blue, ends of the visible band at the ends of the strip', () => { const b = { x: 100, w: 200 }; assert.equal(nmX(b, VISIBLE[0]), 100); assert.equal(nmX(b, VISIBLE[1]), 300); assert.ok(nmX(b, 656) > nmX(b, 486)); });
