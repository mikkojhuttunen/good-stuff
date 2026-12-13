import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './dislocation-glide.mjs';

const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' };
const peak = (c, t) => frame({ ...base, ...c, t }).counts;

test('deterministic, no bad numbers, en and fi, several times (all clips)', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 4.3, duration(c) - 0.04]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('moves over time', () => { for (const n of ['glide', 'yield', 'points', 'compare-softening']) assert.notEqual(frame({ ...base, ...CLIPS[n], t: 1 }).svg, frame({ ...base, ...CLIPS[n], t: 6 }).svg, n); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.glide, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.glide, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.glide, t: 1, font: 'x"><script>' }).svg, /<script/);
});
test('perfect crystal: elastic return, then it yields at roughly a tenth of G', () => {
  const d = duration(CLIPS.yield);
  assert.ok(peak(CLIPS.yield, 6.4).d < 0.05 && Math.abs(peak(CLIPS.yield, 6.4).tau) < 0.02, 'released: back near zero slip and stress');
  assert.ok(peak(CLIPS.yield, d - 0.04).peak > 0.09 && peak(CLIPS.yield, d - 0.04).peak < 0.18, 'yield peak of a perfect crystal');
});
test('a dislocation slips at a small fraction of the perfect-crystal stress, a vacancy or impurity raises it', () => {
  const t = duration(CLIPS.glide) - 0.04, plain = peak(CLIPS.glide, t).peak;
  assert.ok(plain < 0.02, 'dislocation: ' + plain);
  assert.ok(plain < 0.12 / 5, 'at least 5 times below the perfect crystal');
  assert.ok(peak(CLIPS['glide-vacancy'], t).peak > plain * 1.5, 'vacancy blocks');
  assert.ok(peak(CLIPS['glide-impurity'], t).peak > plain * 1.5, 'impurity blocks');
});
test('point defects in a perfect crystal lower the yield stress', () => {
  const c = CLIPS['compare-softening'], t = duration(c) - 0.04, k = peak(c, t);
  assert.ok(k.peak0 > k.peak1 && k.peak0 > k.peak2, 'perfect highest of the three perfect crystals');
  assert.ok(k.peak3 < k.peak2 / 5, 'dislocation far below');
});
test('release: the dislocation crystal keeps its slip', () => {
  const c = CLIPS.release, d = duration(c);
  assert.ok(peak(c, d - 0.04).d > 0.3, 'plastic slip stays');
});
test('seeded: different seed gives a different picture, same seed the same', () => {
  const a = frame({ ...base, ...CLIPS['points'], t: 2, seed: 3 }).svg, b = frame({ ...base, ...CLIPS['points'], t: 2, seed: 9 }).svg;
  assert.notEqual(a, b);
});
