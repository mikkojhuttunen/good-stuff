import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './xray-diffraction.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, duration() - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration() }).svg); });
test('bragg clip: glancing angle runs 5 to 60 degrees; path difference is 2 d sin theta with d = 2 lambda', () => {
  const a = frame({ ...base, ...CLIPS.bragg, t: 0 }).counts, b = frame({ ...base, ...CLIPS.bragg, t: 6 }).counts;
  assert.ok(Math.abs(a.theta - 5) < 1e-9 && Math.abs(b.theta - 60) < 1e-9);
  assert.ok(Math.abs(b.n - 4 * Math.sin(Math.PI / 3)) < 1e-9);
  const bragg1 = frame({ ...base, ...CLIPS.bragg, theta: (Math.asin(0.25) * 180) / Math.PI }).counts; assert.ok(Math.abs(bragg1.n - 1) < 1e-9);
});
test('weight clip: fB = 0 gives all spots, fB = fA removes the odd spots; (1 0) cancels, (1 1) adds', () => {
  const a = frame({ ...base, ...CLIPS.weight, t: 0 }).counts, b = frame({ ...base, ...CLIPS.weight, t: 6 }).counts;
  assert.equal(a.fB, 0); assert.equal(a.absent, 0); assert.ok(Math.abs(a.I10 - 1) < 1e-9);
  assert.equal(b.fB, 1); assert.equal(b.absent, 24); assert.ok(b.I10 < 1e-9 && Math.abs(b.I11 - 4) < 1e-9);   // 7 x 7 spots, 24 with h + k odd
});
test('move clip: B walks the diagonal; at (1/2, 1/2) the odd spots vanish, at (1/4, 1/4) (1 0) has |S|^2 = 2', () => {
  const m = (t) => frame({ ...base, ...CLIPS.move, t }).counts;
  assert.equal(m(0).u, 0); assert.ok(Math.abs(m(6).u - 0.5) < 1e-9 && m(6).I10 < 1e-9); assert.ok(Math.abs(m(3).I10 - 2) < 1e-9);
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.weight, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.weight, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.weight, t: 1, font: 'x"><script>' }).svg, /<script/);
});
