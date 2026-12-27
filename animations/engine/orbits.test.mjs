import test from 'node:test';
import assert from 'node:assert/strict';
import { path, body, earth, sector, formula } from './orbits.mjs';
import { palette, BASE } from './core.mjs';
test('orbit drawings are clean in light and dark; a formula draws its vector arrows only with text on', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p), out = [], e = { P, k: 1, o: { ...BASE, palette: p, style: 'plain', text: true }, add: (...s) => out.push(...s) }; const w = formula(e, 0, 100, [['a'], ' = −GM ', ['r'], ' / r³'], 40, P.ink); assert.ok(w > 150); for (const s of [...out, path(P, [[0, 0], [9, 9]], { dash: '4 8' }), body(P, { x: 0, y: 0 }), earth(P, { x: 0, y: 0, r: 40, turn: 1 }), sector(P, [0, 0], [[1, 0], [0, 1]])]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); out.length = 0; formula({ ...e, o: { ...e.o, text: false } }, 0, 0, [['a']], 40, P.ink); assert.ok(!out.join('').includes('<path')); } });
