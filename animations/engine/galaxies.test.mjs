import test from 'node:test';
import assert from 'node:assert/strict';
import { galaxy, haze, small, arc } from './galaxies.mjs';
import { palette } from './core.mjs';
test('galaxy drawings are clean, repeatable, and turn with the speed', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p), o = { x: 500, y: 500, scale: 6, speed: () => 150 }, a = galaxy(P, { ...o, t: 0 }); assert.equal(a, galaxy(P, { ...o, t: 0 })); assert.notEqual(a, galaxy(P, { ...o, t: 50 })); for (const s of [a, haze(P, { x: 0, y: 0, r: 50 }), small(P, { x: 0, y: 0, turn: 20 }), arc(P, { x: 0, y: 0, r: 40, from: 0, to: 1 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
