import test from 'node:test';
import assert from 'node:assert/strict';
import { charge, plate, force } from './charges.mjs';
import { palette, BASE } from './core.mjs';
const o = { ...BASE, palette: 'bench', style: 'plain' }, clean = s => assert.doesNotMatch(s, /NaN|undefined|Infinity/);
test('charges and plates carry their sign as a shape, not only as a colour', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p), v = s => (s.match(/V-?[\d.]+"/g) || []).length; for (const s of [1, -1, 0]) { clean(charge(P, o, { x: 9, y: 9, sign: s, label: 'q' })); clean(plate(P, o, { x: 9, y: 9, sign: s, vertical: s > 0 })); } assert.equal(v(charge(P, o, { x: 0, y: 0, sign: 1 })), 1); assert.equal(v(charge(P, o, { x: 0, y: 0, sign: -1 })), 0); assert.equal(v(plate(P, o, { x: 0, y: 0, marks: 5 })), 5); } });
test('force arrow starts at the edge of the ball; none without a force', () => { const P = palette('bench'); assert.equal(force(P, o, { x: 0, y: 0, dx: 0, dy: 0 }), ''); assert.match(force(P, o, { x: 0, y: 0, dx: 100, dy: 0, r: 30 }), /M30 0/); });
