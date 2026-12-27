import test from 'node:test';
import assert from 'node:assert/strict';
import { arrow, angleArc, cosineGraph, sled } from './plane.mjs';
import { palette } from './core.mjs';
test('plane drawings are clean in light and dark', () => { for (const n of ['bench', 'nightlab']) { const P = palette(n), out = [], e = { P, k: 1, o: { text: true, uid: 't' }, add: (...a) => out.push(...a) }; arrow(e, [0, 0], [100, 50], P.main); angleArc(e, { x: 0, y: 0, to: 60 }); cosineGraph(e, { top: 20, ticks: [[0, '0']], xlabel: 'a', ylabel: 'b', now: 60, seen: [0, 90], all: 1, color: P.main }); out.push(sled(P, { x: 100, y: 200 })); assert.ok(out.length > 6); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
