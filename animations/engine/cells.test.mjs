import test from 'node:test';
import assert from 'node:assert/strict';
import { can, inside, SITES, ionAt, electronAt } from './cells.mjs';
import { palette, BASE } from './core.mjs';
const o = { ...BASE, palette: 'bench', style: 'plain' }, clean = s => assert.doesNotMatch(s, /NaN|undefined|Infinity/);
test('cells draw cleanly in light and dark, open and closed, empty and full', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p); for (const level of [0, 0.4, 1]) for (const open of [false, true]) clean(can(P, o, { x: 9, y: 9, level, open, turn: 30 })); for (const m of [0, 0.3, 1]) clean(inside(P, o, { x: 0, y: 0, moves: Array(12).fill(m) })); } });
test('twelve different places on both sides; ion and electron start and end together', () => { for (const end of [0, 1]) { assert.equal(new Set(SITES.map((_, i) => ionAt(i, end).join())).size, 12); SITES.forEach((_, i) => { const a = ionAt(i, end), b = electronAt(i, end); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 40); }); } });
