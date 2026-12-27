import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './elsewhere.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('halving, guessing and prices', () => { near(m.left(8, 6, 3), 2, 1e-12); assert.equal(m.questions(8), 3); assert.equal(m.questions(9), 4); assert.equal(m.questions(100000), 17); near(m.marginal(m.BEST), 0, 1e-12); for (let p = 0; p <= 15; p += 0.5) { assert.ok(m.income(p) <= m.income(m.BEST)); assert.ok(m.profit(p) <= m.profit(m.BEST_PROFIT)); } for (const [p, n] of m.TICKET.survey) near(n, m.buyers(p), 5); });
test('rain: the sum of thin slices is the area', () => { let s = 0; for (let i = 0; i < 40000; i++) s += m.rainAt((i + 0.5) * 1e-4) * 1e-4; near(s, m.fallen(4), 1e-6); near(m.fallen(4), 18.5, 1e-12); });
test('length of the day: published values for Helsinki, twelve hours near the equinox, polar day and night in the north', () => { near(m.dayLength(355, 60.17), 5.82, 0.03); near(m.dayLength(172, 60.17), 18.93, 0.04); near(m.dayLength(79, 60.17), 12.15, 0.15); assert.equal(m.dayLength(172, 69.9), 24); assert.equal(m.dayLength(355, 69.9), 0); near(m.dayLength(100, 0), 12.11, 0.02); });
test('a fan of triangles gives the area found by adding up along the edges', () => { for (const F of [m.FIELD, m.DENT]) { let s = 0; F.forEach((p, i) => { s += m.cross(p, F[(i + 1) % F.length]) / 2; }); near(m.areaOf(F), s, 1e-9); } near(m.areaOf(m.FIELD), 3525, 1e-9); assert.ok(m.fan(m.DENT)[1] < 0); near(m.areaOf([[0, 0], [4, 0], [4, 3], [0, 3]]), 12, 1e-12); });
