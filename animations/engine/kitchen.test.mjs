import test from 'node:test';
import assert from 'node:assert/strict';
import { pot, hobTop, flatCoil } from './kitchen.mjs';
import { palette, BASE } from './core.mjs';
const o = { ...BASE, palette: 'bench', style: 'plain' };
test('kitchen drawings are clean, cold and hot, light and dark; bubbles come near boiling', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p); for (const T of [20, 85, 100]) for (const s of [pot(P, o, { x: 0, y: 0, T, steam: T > 99 ? 1 : 0 }), hobTop(P, o, { x: 0, y: 0, T: 2 * T }), hobTop(P, o, { x: 0, y: 0, kind: 'induction', on: 1 }), flatCoil(P, o, { x: 0, y: 0, flow: T / 100 })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); const n = T => (pot(P, o, { x: 0, y: 0, T }).match(/<circle/g) || []).length; assert.ok(n(20) === 0 && n(85) > 0 && n(100) > n(85)); } });
