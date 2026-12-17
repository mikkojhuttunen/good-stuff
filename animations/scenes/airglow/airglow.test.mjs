import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, elevation, sweepHeight } from './airglow.mjs';
import { LAYERS, profile, vanRhijn, airMass, transmission, observed, peakElevation, ohBandNm, scotopic, LINES } from '../../engine/physics/airglow.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 7.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 8 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('layers: heights and widths, one profile per layer', () => {
  assert.equal(LAYERS.length, 5);
  for (const L of LAYERS) { assert.ok(Math.abs(profile(L.key, L.h) - 1) < 1e-12); assert.ok(Math.abs(profile(L.key, L.h + L.fwhm / 2) - 0.5) < 1e-9); }
  const h = (key) => LAYERS.find((l) => l.key === key).h; assert.ok(h('oh') < h('na') && h('na') < h('o2') && h('o2') < h('o1s') && h('o1s') < h('o1d') && h('o1d') > 200);
});

test('Van Rhijn factor and the air mass', () => {
  assert.ok(Math.abs(vanRhijn(90, 90) - 1) < 1e-12); assert.ok(vanRhijn(10, 90) > 3.5 && vanRhijn(10, 90) < 5, 'vr10 ' + vanRhijn(10, 90));
  assert.ok(vanRhijn(0, 90) > 5.5 && vanRhijn(0, 90) < 6.5); for (let e = 1; e < 90; e++) assert.ok(vanRhijn(e, 90) > vanRhijn(e + 1, 90));
  assert.ok(Math.abs(airMass(90) - 1) < 0.01 && airMass(10) > 5 && airMass(10) < 6.2 && airMass(0.5) > 20);
});

test('the airglow is brightest at about 10 to 15 degrees: the Van Rhijn gain against extinction', () => {
  for (const nm of [557.7, 630, 762]) { const pe = peakElevation(90, nm); assert.ok(pe > 5 && pe < 20, nm + ' peak ' + pe); assert.ok(observed(pe, 90, nm) > 1.8 && observed(pe, 90, nm) > observed(90, 90, nm) && observed(2, 90, nm) < observed(pe, 90, nm)); }
  assert.ok(peakElevation(90, 450) > peakElevation(90, 762) - 0.5);   // more extinction in the blue: the peak is higher
  assert.ok(transmission(10, 450) < transmission(10, 762));
});

test('OH Meinel band positions, typical intensities and the dark-adapted eye', () => {
  assert.ok(Math.abs(ohBandNm(6, 2) - 840) < 3, '(6,2) ' + ohBandNm(6, 2)); assert.ok(Math.abs(ohBandNm(8, 3) - 735) < 5); assert.ok(Math.abs(ohBandNm(9, 4) - 784) < 5);
  assert.ok(scotopic(507) > 0.99 && Math.abs(scotopic(557.7) - 0.36) < 0.05 && scotopic(630) < 0.005 && scotopic(762) < 1e-4 && scotopic(500) > scotopic(600));
  const eye = LINES.map((l) => ({ l, v: l.R * scotopic(l.nm) })).sort((a, b) => b.v - a.v); assert.equal(eye[0].l.label, 'O 557.7');
  const flat = [...LINES].sort((a, b) => b.R - a.R); assert.ok(flat[0].nm > 700);
});

test('clip values: sweeps and spectrum switch', () => {
  assert.ok(Math.abs(elevation(0) - 6) < 1e-9 && Math.abs(elevation(0.5) - 90) < 1e-9 && sweepHeight(0.5) > 260);
  assert.equal(frame({ ...base, clip: 'spectrum', t: 0 }).counts.top, 'OH (6-2)'); assert.equal(frame({ ...base, clip: 'spectrum', t: 12 }).counts.top, 'O 557.7');
  const v = frame({ ...base, clip: 'vanrhijn', t: 0 }).counts; assert.ok(v.e === 6 && v.vr > 4 && v.peak > 5 && v.peak < 20);
});
