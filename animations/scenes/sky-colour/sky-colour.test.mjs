import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, phaseOf } from './sky-colour.mjs';
import * as S from '../../engine/physics/optics/skycolour.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 5.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
  }
});

test('Rayleigh optical depth and the white balance', () => {
  assert.ok(Math.abs(S.rayleighTau(550) - 0.0973) < 0.001); assert.ok(Math.abs(S.rayleighTau(400) / S.rayleighTau(700) - (700 / 400) ** 4) < 1.0);   // lambda^-4 with the small correction
  assert.equal(S.chroma(S.SUN0), '#ffffff');
});

test('the sun reddens as it sets: air mass, colour and transmitted blue', () => {
  assert.ok(Math.abs(S.airMass(90) - 1) < 0.02); assert.ok(S.airMass(30) > 1.9 && S.airMass(30) < 2.1); assert.ok(S.airMass(0) > 30 && S.airMass(0) < 40);
  const ratio = (h) => { const [r, , b] = S.linearRGB(S.sunSpectrum(h)); return b / r; };
  assert.ok(ratio(60) > ratio(20) && ratio(20) > ratio(5) && ratio(5) > ratio(1)); assert.ok(ratio(1) < 0.1);
  const [r, , b] = hex(S.chroma(S.sunSpectrum(1))); assert.ok(r === 255 && b < 60);
});

test('the daytime zenith is blue, the sky is brighter near the sun and the horizon glows at sunset', () => {
  const z = hex(S.displayColour(S.skySpectrum(90, 1, 45), 60)); assert.ok(z[2] > z[0] + 40);
  assert.ok(S.luminance(S.skySpectrum(5, 1, 10)) > 3 * S.luminance(S.skySpectrum(5, -1, 10)));
  const g = hex(S.displayColour(S.skySpectrum(2, 1, 0), 60)); assert.ok(g[0] > g[2] + 60);                        // orange horizon towards the setting sun
  assert.ok(S.luminance(S.skySpectrum(90, 1, 10)) > 100 * S.luminance(S.skySpectrum(90, 1, -9)));
});

test('ozone keeps the twilight zenith blue', () => {
  for (const h of [-2, -5, -8]) { const w = S.linearRGB(S.skySpectrum(90, 1, h, { aerosol: 0.02 })), n = S.linearRGB(S.skySpectrum(90, 1, h, { aerosol: 0.02, ozone: false })); assert.ok(w[2] / w[0] > 1.4 * n[2] / n[0], 'h=' + h); }
  assert.ok(S.ozonePath(0) > 10 && S.ozonePath(-9) > S.ozonePath(0) && S.ozonePath(90) < 1.1); assert.ok(S.ozoneTau(600) > 5 * S.ozoneTau(450));
});

test('clips: lambda exponent, sunset phases, twilight counts', () => {
  const a = frame({ ...base, clip: 'lambda', p: 0 }).counts, b = frame({ ...base, clip: 'lambda', p: 4 }).counts; assert.ok(Math.abs(a.blueOverRed - 1) < 0.01); assert.ok(b.blueOverRed > 3.5); assert.equal(a.sun, '#ffffff');
  assert.equal(phaseOf(20), 'day'); assert.equal(phaseOf(3), 'gold'); assert.equal(phaseOf(-3), 'civil'); assert.equal(phaseOf(-8), 'naut');
  const s = frame({ ...base, clip: 'sunset', h: 1 }).counts; assert.equal(s.pixels, 100); assert.equal(s.sunHex.slice(0, 3), '#ff');
  const t = frame({ ...base, clip: 'twilight', h: -4 }).counts; assert.ok(t.blueOverRedOzone > 1.4 * t.blueOverRedNoOzone);
});
