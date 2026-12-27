import test from 'node:test';
import assert from 'node:assert/strict';
import { place, line, mark, hop } from './logscale.mjs';
import { speaker, arcs, vacuum, head } from './sounds.mjs';
import { palette } from './core.mjs';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);
test('a number line between equal differences and equal factors', () => { const g = { x: 100, w: 900, lo: 0, hi: 3 }; near(place({ ...g, share: 0 }, 500), 550); near(place(g, 10), 400); near(place(g, 6) - 100, place(g, 2) + place(g, 3) - 200); });
test('drawings are clean in light and dark', () => { for (const n of ['bench', 'nightlab']) { const P = palette(n); for (const s of [line(P, { x: 1, y: 2, w: 9 }), mark(P, { x: 1, y: 2 }), hop(P, { a: 0, b: 100, y: 5 }), speaker(P, { x: 9, y: 9 }), arcs(P, { x: 9, y: 9, t: 0.3 }), vacuum(P, { x: 9, y: 9 }), head(P, { x: 9, y: 9 }), head(P, { x: 9, y: 9, phones: true })]) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
