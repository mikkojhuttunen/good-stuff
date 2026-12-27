import test from 'node:test';
import assert from 'node:assert/strict';
import { palette } from './core.mjs';
import * as c from './photocell.mjs';
const P = palette('bench'), S = { t: 9, from: 0, to: 6, rate: 3, nm: 450, plate: 260, y: 350, h: 400 };
test('stream: no electrons without energy, half of the hits with every = 2', () => { const a = c.stream(P, { ...S, Ek: -0.3 }), b = c.stream(P, { ...S, Ek: 0.4 }); assert.equal(a.freed, 0); assert.equal(a.hits, 18); assert.equal(b.freed, 9); });
test('the same input gives the same picture, without bad numbers', () => { const f = () => c.stream(P, { ...S, t: 3, Ek: 0.4 }).svg + c.plate(P, { x: 0, y: 0 }) + c.step(P, { x: 0, y0: 400, W: 2.3 }).svg + c.tube(P, { x: 0, y: 0, w: 100, h: 50 }); assert.equal(f(), f()); assert.doesNotMatch(f(), /NaN|undefined|Infinity/); });
test('step: the metal lies W below the free level', () => { const q = c.step(P, { x: 0, y0: 400, W: 2, unit: 100 }); assert.equal(q.at(-2) - q.at(0), 200); });
