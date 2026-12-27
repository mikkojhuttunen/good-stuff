import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './calculus.mjs';
import { palette, BASE } from '../../engine/core.mjs';
import * as B from '../../engine/board.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-4) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;

test('the numbers named in the captions are the numbers in the picture', () => {
  near(at('derivative', 3).slope, 2); near(at('slope', 1).slope, 0); near(at('slope', 3).slope, 0); near(at('slope', 2).slope, -1); assert.deepEqual([0, 1, 2, 3].map(k => at('integral', k).n), [4, 8, 16, 64]); near(at('integral', 4).sum, 8 / 3);
  [0, 1, 4].forEach((v, k) => near(at('accumulate', k).area, v)); near(at('partial', 2).d, -2); near(at('partial', 4).d, -1); near(at('circle', 1).sin, 0.5); near(at('circle', 2).sin, 1);
});
test('the same mathematics elsewhere: price, rain, daylight', () => { const p = at('price', 3); near(p.p, 7.5); near(p.slope, 0); near(p.best, 1125); near(p.profitAt, 8.5); assert.ok(at('price', 2).slope > 0); near(at('price', 2).p, 4); const r = at('rain', 3); near(r.mm, 18.5); near(r.roof, 1850); const d = at('daylight', 3); near(d.hi - d.lo, 13.1, 0.1); assert.ok(d.now > 5 && d.now < 6 && d.SPRING > 59 && d.SPRING < 91 && d.gap < 0.7, JSON.stringify(d)); near(at('daylight', 2).now, 0, 0.1); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, 6.9, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
test('board: a line is cut to the graph, an area below the axis is hatched', () => {
  const P = palette('bench'), tf = p => p; assert.equal(B.lineAt(tf, [0, 50], 0.001, { xlim: [0, 1], ylim: [0, 1], color: '#000' }), ''); assert.ok(B.area(P, { tf, f: () => -1, a: 0, b: 1 }).split('<path').length > 10); assert.ok(B.unitCircle(P, BASE, { x: 0, y: 0, angle: 4 }).point[1] > 0);
});
