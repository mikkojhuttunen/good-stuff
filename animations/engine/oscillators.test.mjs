import test from 'node:test';
import assert from 'node:assert/strict';
import { hang, cart, bob, bobAt } from './oscillators.mjs';
import { palette } from './core.mjs';
test('oscillator drawings are clean in light and dark and move', () => { for (const n of ['bench', 'nightlab']) { const P = palette(n); for (const s of [hang(P, { x: 300, ceiling: 200, y: 500 }), cart(P, { wall: 100, x: 400, track: 500 }), cart(P, { wall: 100, x: 400, track: 500, stiff: true }), bob(P, { x: 300, y: 200, L: 200, angle: 1 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); assert.notEqual(cart(P, { wall: 100, x: 400, track: 500 }), cart(P, { wall: 100, x: 420, track: 500 })); } const b = bobAt({ x: 0, y: 0, L: 100, angle: Math.PI / 2 }); assert.ok(Math.abs(b[0] - 100) < 1e-9 && Math.abs(b[1]) < 1e-9); });
