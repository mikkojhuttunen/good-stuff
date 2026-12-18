import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, sunH, latOf, shade, exposure } from './twilight-sky.mjs';
import { skyAt, lum, meanLum, phaseOf, midnightElevation, hourAngle, sinkMinutes, SUNSET, table, HMAX, HMIN } from '../../engine/physics/optics/twilight.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam, moves, text off', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 7]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 6 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('twilight phases and geometry: lowest sun at midsummer, equinox civil twilight', () => {
  assert.equal(phaseOf(5), 'day'); assert.equal(phaseOf(-3), 'civil'); assert.equal(phaseOf(-8), 'nautical'); assert.equal(phaseOf(-15), 'astronomical'); assert.equal(phaseOf(-20), 'night');
  assert.ok(Math.abs(midnightElevation(60.17) + 6.39) < 0.01, 'Helsinki ' + midnightElevation(60.17));   // civil twilight all night, nautical just not reached
  assert.ok(Math.abs(midnightElevation(66.56)) < 0.01);
  const eq45 = sinkMinutes(45, 0, SUNSET, -6); assert.ok(eq45 > 27 && eq45 < 33, 'equinox 45 ' + eq45);   // about half an hour
  assert.ok(sinkMinutes(60, 0, SUNSET, -6) > eq45 * 1.2, 'longer at high latitude');
  assert.equal(hourAngle(80, 23.44, 0), null);   // midnight sun: never sets
  assert.ok(Math.abs(hourAngle(0, 0, 0) - 90) < 1e-9);
});

test('the table: the sky falls steeply, the sun side stays brightest, the glow sinks', () => {
  table(0.04);
  const z = (h) => lum(skyAt(h, 0, 90)), sun = (h) => lum(skyAt(h, 0, 5)), opp = (h) => lum(skyAt(h, 180, 5));
  assert.ok(z(6) / z(-6) > 300 && z(-6) / z(-9) > 100, 'zenith ' + z(6) + ' ' + z(-6) + ' ' + z(-9));
  for (const h of [6, 0, -4, -8]) assert.ok(sun(h) > opp(h) && sun(h) > z(h), 'sun side ' + h);
  // log interpolation between table elevations lies between the neighbours
  const a = z(-4), b = z(-5), m = z(-4.5); assert.ok(m < a && m > b && Math.abs(m - Math.sqrt(a * b)) / m < 0.05);
  // the glow sinks: the sun-side sky 30 degrees up against 2 degrees up gets relatively darker as the sun goes below -3 degrees
  const rel = (h) => lum(skyAt(h, 0, 30)) / lum(skyAt(h, 0, 2));
  assert.ok(rel(-3) > 3 * rel(-8) && rel(-8) < 0.1, 'glow height ' + rel(-3) + ' ' + rel(-8));
  // the sky towards the sun is orange near the horizon and the zenith bluer in twilight
  const c = skyAt(-3, 0, 1); assert.ok(c[0] > c[2], 'orange horizon'); const zz = skyAt(-5, 0, 90); assert.ok(zz[2] > zz[0], 'blue zenith');
  assert.ok(meanLum(-6) < meanLum(0) / 10);
});

test('display: hue kept, brightness compressed; exposure grows as the sky darkens', () => {
  assert.ok(exposure(-8) > 1000 * exposure(4));
  assert.match(shade([0.01, 0.02, 0.03], 60), /^#[0-9a-f]{6}$/); assert.equal(shade([0, 0, 0], 60), '#000000');
  assert.ok(Math.abs(sunH(0) - 6) < 1e-9 && Math.abs(sunH(0.5) + 9) < 1e-9); assert.ok(Math.abs(latOf(0) - 52) < 1e-9 && Math.abs(latOf(0.5) - 70) < 1e-9);
  assert.equal(HMAX - HMIN, 15);
});

test('clip values: dome readout, fall and latitude', () => {
  const d = frame({ ...base, clip: 'dome', t: 0 }).counts, d9 = frame({ ...base, clip: 'dome', t: 9 }).counts; assert.ok(d.zen > 1000 * d9.zen && Math.abs(d9.h + 9) < 1e-9);
  const l = frame({ ...base, clip: 'latitude', t: 8 }).counts; assert.ok(Math.abs(l.lat - 70) < 1e-9 && l.hm > 3 && l.eq > 55 && l.eq < 70, JSON.stringify(l));
  const l2 = frame({ ...base, clip: 'latitude', t: 0 }).counts; assert.ok(l2.hm < -12);
});
