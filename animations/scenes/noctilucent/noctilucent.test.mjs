import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, depression, skyDepression, dayOf, dateStr, density } from './noctilucent.mjs';
import * as N from '../../engine/physics/optics/nlc.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam, moves, text off', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 5.5]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 5 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('geometry: the layer at 83 km is lit overhead until the sun is 9.2 degrees down, and visible up to about 18', () => {
  assert.ok(Math.abs(N.critical(83) - 9.2) < 0.05);
  assert.ok(N.lit(0, 9.0) && !N.lit(0, 9.5));
  assert.ok(N.visibleBand(8) && N.visibleBand(8)[0] === 0);
  const e10 = N.visibleElevations(10), e14 = N.visibleElevations(14), e17 = N.visibleElevations(17);
  assert.ok(e10[1] > e14[1] && e14[1] > e17[1] && e17[1] > 0, 'top elevations ' + [e10[1], e14[1], e17[1]]);
  assert.ok(e14[1] > 4 && e14[1] < 9, 'at 14 degrees the layer is seen up to about 6 degrees: ' + e14[1]);
  assert.equal(N.visibleBand(19), null);
  assert.ok(Math.abs(N.elevationOf(N.thetaOf(12)) - 12) < 1e-6 && N.elevationOf(0) === 90);
});

test('light on the cloud: blue deep in the lit zone, orange near the shadow edge', () => {
  const deep = N.cloudLight(3), edge = N.cloudLight(8.8);
  assert.ok(deep.hue[2] > deep.hue[0] && deep.hue[2] > 0.99, 'blue deep inside');
  assert.ok(edge.hue[0] > edge.hue[2] && edge.Y < 0.2 * deep.Y, 'orange and faint at the edge');
  assert.equal(N.cloudLight(12), null);
});

test('season: frost point near 147 K at 83 km, the season is June to mid August', () => {
  const tf = N.frostPoint(83); assert.ok(tf > 140 && tf < 153, 'frost point ' + tf);
  assert.ok(N.frostPoint(70) > N.frostPoint(90) + 5, 'frost point rises towards the denser air');
  const [a, b] = N.season(); assert.ok(a > 140 && a < 170 && b > 215 && b < 245, 'season ' + a + ' ' + b);
  assert.ok(Math.abs(N.mesopauseT(193) - 130) < 1e-9 && N.mesopauseT(10) > 180);
  assert.ok(Math.abs(N.pIce(150) - 3.2e-6) / 3.2e-6 < 0.5 || N.pIce(150) > 1e-6);
  assert.ok(N.temperature(88, N.SUMMER.tm, N.SUMMER.zm) === 130 && N.temperature(60, 130, 88) > 200);
  assert.equal(dateStr(1), 'Jan 1'); assert.equal(dateStr(193), 'Jul 12'); assert.equal(dateStr(193, 'fi'), '12. heinäk.');
});

test('clip values and the pattern', () => {
  assert.equal(depression(0), 0); assert.ok(Math.abs(depression(0.5) - 18) < 1e-9); assert.ok(Math.abs(skyDepression(0) - 3) < 1e-9 && Math.abs(skyDepression(0.5) - 17) < 1e-9); assert.equal(dayOf(0), 1);
  const g = frame({ ...base, clip: 'geometry', t: 3.2 }).counts; assert.ok(g.d > 4 && g.top >= 0);
  const g12 = frame({ ...base, clip: 'geometry', d: 12 }).counts; assert.ok(g12.top > 8 && g12.top < 20, 'top at 12: ' + g12.top);
  const se = frame({ ...base, clip: 'season', t: 8.5 }).counts; assert.equal(se.cold, 1); assert.equal(frame({ ...base, clip: 'season', t: 0.5 }).counts.cold, 0);
  const vals = []; for (let i = 0; i < 200; i++) vals.push(density(i * 7.3, i * 3.1, 0.2)); assert.ok(vals.every((v) => v >= 0 && v <= 1) && Math.max(...vals) > 0.6 && Math.min(...vals) < 0.2);
});
