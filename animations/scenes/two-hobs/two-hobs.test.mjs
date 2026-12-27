import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './two-hobs.mjs';
import { SAME, FULL, clock, COOL, MORE, LATE } from './setup.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  assert.deepEqual([SAME.induction, SAME.plate, FULL.induction, FULL.plate].map(r => clock(r.tEnd)), ['5 min 21 s', '5 min 46 s', '3 min 2 s', '6 min 21 s']); near(at('race', 2).induction, 100, 0.3); assert.ok(at('race', 2).plate < 97); near(at('race', 3).lead, 25, 1);
  const w = at('where', 4); near(w.plate[0], 503, 1); near(w.plate[4], 692, 1); near(w.induction[4], 643, 1); near(w.share[0], 0.73, 0.005); near(w.share[1], 0.78, 0.005); near(at('where', 1).plate[2], 68, 1);
  near(at('eddy', 0).J, 0); near(at('eddy', 1).J, 1); near(at('eddy', 3).J, -1); near(at('off', 0).water[0], 80, 0.5); near(Math.max(...Array.from({ length: 180 }, (_, i) => COOL.plate.at(5 * i).T[2])), 88, 0.5); assert.ok(at('off', 3).water[1] < 80 && at('off', 1).hob[0] > 100);
  near(MORE.plate.tEnd - MORE.induction.tEnd, 3, 0.6); near(LATE, 99, 0.5); assert.ok((at('full', 1).induction - 20) / (at('full', 1).plate - 20) > 3); near(FULL.plate.tEnd / FULL.induction.tEnd, 2, 0.15);
  near(at('full', 4).cents[0], 2.9, 0.05); near(at('full', 4).cents[1], 2.7, 0.05); near(at('metal', 0).d, 3.9, 0.05); near(at('metal', 1).d, 0.17, 0.005); near(at('metal', 2).d, 0.53, 0.005); near(at('metal', 3).ratio, 65, 1);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
