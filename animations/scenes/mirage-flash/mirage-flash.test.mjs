import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, centreAlt, swing, sizeTable, DTS } from './mirage-flash.mjs';
import { mapAt, grid, flashSize, scaleOf, WL, RAD, SIZE_45, trueAt, halfWidth } from '../../engine/physics/optics/flash.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam, moves, text off', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 6.5]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 4 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('air refracts blue more than red: the maps part, the Sun sets lower in the blue', () => {
  assert.ok(scaleOf(440) > scaleOf(550) && scaleOf(550) > scaleOf(680) && Math.abs(scaleOf(550) - 1) < 1e-9);
  const b = mapAt(0, 440), r = mapAt(0, 680);
  // for the same apparent altitude the true altitude of the blue ray is lower: the blue image is lifted more
  assert.ok(trueAt(b, 0) < trueAt(r, 0), 'blue ' + trueAt(b, 0) + ' red ' + trueAt(r, 0));
  // standard refraction at the horizon (10 m): true altitude of the apparent horizon about -0.63 degrees
  assert.ok(Math.abs(b[0][1] * 60 + 38) < 2, 'horizon ' + b[0][1] * 60);
});

test('a strong inversion folds the map: much more of the Sun is seen at the same true altitude', () => {
  const sees = (dT, hc) => { const g = grid(dT, 0.0015); let n = 0; for (let i = 0; i < g.n; i++) if (g.T.some((col) => { const t = col[i]; return t !== null && Math.abs(t - hc) < RAD; })) n++; return n * g.st * 60; };
  const s0 = sees(0, -0.8), s12 = sees(12, -0.8);
  assert.ok(s0 < 7 && s12 > 12, 'seen ' + s0 + ' ' + s12);
});

test('standard flash: a thin rim for about a second; inversions make it taller and longer', () => {
  const f0 = flashSize(0, 45);
  assert.ok(f0.height > 0.1 && f0.height < 0.6, 'height ' + f0.height); assert.ok(f0.seconds > 0.5 && f0.seconds < 2.5, 'seconds ' + f0.seconds);
  const f12 = flashSize(12, 45); assert.ok(f12.height > 5 * f0.height && f12.seconds > 2 * f0.seconds, JSON.stringify(f12));
  for (const [d, h, sec] of SIZE_45) if (d === 0 || d === 12) { const f = flashSize(d, 45); assert.ok(Math.abs(f.height - h) < 0.01 && Math.abs(f.seconds - sec) < 0.02, 'table ' + d); }
  const tab = sizeTable(45); for (let i = 1; i < tab.length; i++) assert.ok(tab[i].height >= tab[i - 1].height - 1e-9 && tab[i].seconds >= tab[i - 1].seconds - 1e-9, 'monotonic ' + i);
  assert.equal(tab.length, DTS.length);
});

test('the disc chord and the Sun sweep', () => {
  const rows = mapAt(0, 540); assert.equal(halfWidth(rows, 0, 5), 0);
  const t0 = trueAt(rows, 0); assert.ok(Math.abs(halfWidth(rows, 0, t0) - RAD) < 1e-9);
  assert.ok(Math.abs(centreAlt(0) + 0.825) < 1e-9 && Math.abs(centreAlt(0.5) + 1.325) < 1e-9);
  assert.equal(swing(0, 12), 0); assert.ok(Math.abs(swing(0.5, 12) - 12) < 1e-9); assert.equal(WL.length, 6);
});

test('clip values: setting rims, map parting, flash at 12 K', () => {
  const s = frame({ ...base, clip: 'setting', t: 6.5 }); assert.ok(s.counts.rim2 > 2, 'rim ' + s.counts.rim2);
  const m0 = frame({ ...base, clip: 'map', t: 0 }), m12 = frame({ ...base, clip: 'map', t: 8 }); assert.ok(m12.counts.seen > m0.counts.seen && m12.counts.part > m0.counts.part, JSON.stringify([m0.counts, m12.counts]));
});
