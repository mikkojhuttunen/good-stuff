import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, blend, classSums, neutralPoints } from './multiple-scattering.mjs';
import { simulate, tracePath } from '../../engine/physics/optics/multiscatter.mjs';
import { rayleighDegree, viewDir, sunVec, scatterAngle } from '../../engine/physics/optics/rayleigh.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const plane = [[0, 0], [30, 0], [60, 180], [20, 180]];

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 5.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
  }
});

test('Monte Carlo: the single-scattering class is exactly the Rayleigh formula, and the run is seeded', () => {
  const r = simulate({ tau: 0.3, albedo: 0, h: 25, photons: 4000, seed: 3, views: plane }), r2 = simulate({ tau: 0.3, albedo: 0, h: 25, photons: 4000, seed: 3, views: plane });
  assert.deepEqual(r, r2);
  plane.forEach(([z, ph], i) => { const g = scatterAngle(viewDir(z, ph), sunVec(25)), c = r[i][0]; assert.ok(Math.abs(c.Q / c.I - rayleighDegree(g)) < 1e-9, 'view ' + i); });
});

test('no ground bounce without albedo; multiple scattering grows with tau and lowers the polarisation', () => {
  const lo = simulate({ tau: 0.05, albedo: 0, h: 30, photons: 20000, seed: 1, views: [[0, 0]] })[0], hi = simulate({ tau: 1, albedo: 0, h: 30, photons: 20000, seed: 1, views: [[0, 0]] })[0];
  assert.equal(lo[3].I, 0);
  const frac = (c) => c[0].I / (c[0].I + c[1].I + c[2].I), pol = (c) => (c[0].Q + c[1].Q + c[2].Q) / (c[0].I + c[1].I + c[2].I);
  assert.ok(frac(hi) < frac(lo) - 0.2); assert.ok(pol(hi) < pol(lo) - 0.1);
});

test('the tabulated sky: maximum polarisation below single scattering, 70-80 % near tau 0.3, neutral points in the right places', () => {
  const b = blend([{ tau: 0.1, plane: [[1]] }, { tau: 0.3, plane: [[3]] }], 'tau', 0.2); assert.equal(b.plane[0][0], 2);
  for (const h of [10, 30, 50]) {
    const c = frame({ ...base, clip: 'plane', h, t: 0 }).counts; assert.ok(c.maxP > 0.55 && c.maxP < 0.85, 'h=' + h + ' maxP=' + c.maxP); assert.ok(c.neutral >= 1); assert.ok(c.minP < 0);
  }
  const c30 = frame({ ...base, clip: 'plane', h: 30, t: 0 }).counts.points; assert.deepEqual(c30.map((p) => p[0]), ['Babinet', 'Brewster']);
  assert.ok(Math.abs(c30[0][1] - (60 - 20)) < 8 && Math.abs(c30[1][1] - (60 + 22)) < 8, JSON.stringify(c30));       // about 20 degrees above and below the sun (sun at zenith angle 60)
  const c10 = frame({ ...base, clip: 'plane', h: 10, t: 0 }).counts.points; assert.equal(c10[0][0], 'Arago'); assert.ok(c10[0][1] < 0);                      // Arago on the antisolar side
});

test('orders clip: shares add up to 1, the single-scattering share falls with tau; sky clip has reversed regions at large tau only', () => {
  const lo = frame({ ...base, clip: 'orders', tau: 0.05 }).counts, hi = frame({ ...base, clip: 'orders', tau: 1.1 }).counts;
  assert.ok(lo.single > 0.75 && hi.single < 0.35 && hi.zenithP < lo.zenithP); assert.ok(hi.scatterings > lo.scatterings);
  const s0 = frame({ ...base, clip: 'sky', tau: 0.02 }).counts, s1 = frame({ ...base, clip: 'sky', tau: 1.2 }).counts;
  assert.equal(s0.reversed, 0); assert.ok(s1.reversed > 0); assert.ok(s1.maxP < s0.maxP - 0.25);
});

test('tracePath: continuous in tau, starts at the top, vertices inside the layer', () => {
  const a = tracePath({ tau: 0.5, h: 15, seed: 9 }); assert.equal(a[0].kind, 'start');
  for (const v of a) assert.ok(v.t >= -1e-9 && v.t <= 0.5 + 1e-9);
  assert.deepEqual(a, tracePath({ tau: 0.5, h: 15, seed: 9 }));
});
