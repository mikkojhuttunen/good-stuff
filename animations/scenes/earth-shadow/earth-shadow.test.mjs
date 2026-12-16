import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, features, skyAt } from './earth-shadow.mjs';
import { shadowHeight, skySpectrum, skySpectrum3, linearRGB, luminance } from '../../engine/physics/optics/skycolour.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const redness = (sp) => { const [r, , b] = linearRGB(sp); return r / (r + b); };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 4, 7.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
  }
});

test('shadow height: none for a sun above the horizon, the tangent-ray geometry straight up, rising as the sun sinks', () => {
  assert.equal(shadowHeight(40, 180, 5), 0);
  for (const h of [-3, -5, -7]) { const want = 6371 * (1 / Math.cos(-h * Math.PI / 180) - 1); assert.ok(Math.abs(shadowHeight(90, 0, h) - want) < 1.5, 'h=' + h + ' ' + shadowHeight(90, 0, h) + ' vs ' + want); }
  const z = (h) => shadowHeight(30, 180, h); assert.ok(z(-1) < z(-3) && z(-3) < z(-5) && z(-5) < z(-7));
});

test('the 3D sky agrees with the vertical-plane sky and is mirror symmetric in azimuth', () => {
  const a = skySpectrum(10, -1, 3), b = skySpectrum3(10, 180, 3); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= 1e-12 * Math.max(1, v)));
  const c = skySpectrum3(15, 70, -2), d = skySpectrum3(15, 290, -2); c.forEach((v, i) => assert.ok(Math.abs(v - d[i]) <= 1e-9 * Math.max(1e-30, v)));
});

test('edge and belt: the edge rises with the sun going down, the belt is above it and redder than the sky higher up', () => {
  const f = [-1, -3, -5].map((h) => features(h, 0.05)); assert.ok(f[0].edge < f[1].edge && f[1].edge < f[2].edge);
  for (const [i, h] of [-1, -3, -5].entries()) { assert.ok(f[i].belt >= f[i].edge && f[i].belt <= f[i].edge + 10); assert.ok(redness(skySpectrum3(f[i].belt, 180, h, { aerosol: 0.05 })) > redness(skySpectrum3(40, 180, h, { aerosol: 0.05 })) + 0.1); }
  assert.ok(f[1].edge > 3 && f[1].edge < 9);                                                    // at h = -3 degrees the edge is a few degrees above the horizon
});

test('the shadow is dark and the floor keeps it from being black; the sky just above the edge is much brighter', () => {
  const lo = skyAt(2, 180, -3, 0.05), hi = skyAt(12, 180, -3, 0.05);
  assert.equal(luminance(lo.single), 0); assert.ok(luminance(lo.spec) > 0); assert.ok(luminance(hi.single) > 3 * luminance(lo.spec));
});

test('clip counts: no shadow label for a sun above the horizon, shadow rows and a rising edge otherwise', () => {
  const day = frame({ ...base, clip: 'panorama', h: 2 }); assert.match(day.svg, /no shadow yet/);
  const a = frame({ ...base, clip: 'panorama', h: -2 }).counts, b = frame({ ...base, clip: 'panorama', h: -6 }).counts; assert.ok(b.edge > a.edge); assert.equal(a.rows, 45);
  assert.doesNotMatch(frame({ ...base, clip: 'panorama', h: -4 }).svg, /no shadow yet/);
  assert.ok(frame({ ...base, clip: 'height', h: -5 }).counts.z30 > 20);
});
