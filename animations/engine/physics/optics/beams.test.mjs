import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from './beams.mjs';
import { trace } from './raytrace.mjs';
import { sphericalLens, surfacesOf } from './parts.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);
const rel = (a, b, tol, msg) => close(a / b, 1, tol, msg);
const w0 = 0.3, wl = 0.03;

test('Hermite and Laguerre polynomials', () => {
  close(B.hermite(2, 1.5), 4 * 2.25 - 2, 1e-12); close(B.hermite(3, 0.5), 8 * 0.125 - 12 * 0.5, 1e-12);
  close(B.laguerre(2, 1, 0.5), 1.625, 1e-12);
});
test('angular spectrum of HG_m is the same Hermite-Gaussian in frequency (HG is its own Fourier transform)', () => {
  for (const m of [0, 1, 2]) {
    const s = B.spectrum1d(B.hg1(m, w0), { N: 512, half: 3 }), peak = Math.max(...s.S);
    for (const k of [250, 260, 270, 285]) {   // compare shape: S(f) / peak vs |H_m(sqrt2 pi w0 f) exp(-pi^2 w0^2 f^2)|^2 / its own peak at same index
      const f = s.f[k], th = (B.hermite(m, Math.SQRT2 * Math.PI * w0 * f) * Math.exp(-((Math.PI * w0 * f) ** 2))) ** 2;
      const pk = Math.max(...s.f.map((g) => (B.hermite(m, Math.SQRT2 * Math.PI * w0 * g) * Math.exp(-((Math.PI * w0 * g) ** 2))) ** 2));
      close(s.S[k] / peak, th / pk, 2e-3, 'm=' + m + ' k=' + k);
    }
  }
});
test('2D bundles reproduce size, divergence and M^2 = 2m + 1 of HG_m', () => {
  for (const m of [0, 1, 2, 3]) {
    const th = B.hgTheory(m, w0, wl), rays = B.fieldRays2d(B.hg1(m, w0), { wl, nRays: 3000, half: 3 });
    rel(B.rms(rays, 1), th.sigma, 0.02, 'sigma m=' + m); rel(B.rmsSlope(rays, 1), th.sigmaTheta, 0.03, 'divergence m=' + m);
    rel(B.beamQuality(rays, 1, wl), th.M2, 0.04, 'M2 m=' + m);
  }
});
test('propagation: sigma(z)^2 = sigma0^2 + (sigma_theta z)^2, matching the Gaussian beam w(z)', () => {
  const rays = B.fieldRays2d(B.hg1(0, w0), { wl, nRays: 3000, half: 3 }), zR = (Math.PI * w0 * w0) / wl;
  for (const z of [zR, 3 * zR]) rel(B.rms(B.atPlane(rays, z), 1), (w0 * Math.sqrt(1 + (z / zR) ** 2)) / 2, 0.03, 'z=' + z);
});
test('curved wavefront: a beam built at z = zR with w(zR) and R(zR) continues like the waist beam', () => {
  const zR = (Math.PI * w0 * w0) / wl, wz = w0 * Math.SQRT2, Rz = 2 * zR;
  const rays = B.fieldRays2d(B.hg1(0, wz), { wl, nRays: 3000, half: 4, R: Rz });
  rel(B.rms(B.atPlane(rays, 1 * zR), 1), (w0 * Math.sqrt(5)) / 2, 0.03);
});
test('3D bundles: HG10 / HG01 have the right rms radii and angles; LG01 ring and spectrum', () => {
  const r10 = B.fieldRays3d(B.hg(1, 0, w0), { wl, nRays: 4000, half: 3 });
  rel(B.rms(r10, 1), B.hgTheory(1, w0, wl).sigma, 0.04); rel(B.rms(r10, 2), B.hgTheory(0, w0, wl).sigma, 0.04);
  rel(B.rmsSlope(r10, 1), B.hgTheory(1, w0, wl).sigmaTheta, 0.05); rel(B.rmsSlope(r10, 2), B.hgTheory(0, w0, wl).sigmaTheta, 0.05);
  const r01 = B.fieldRays3d(B.hg(0, 1, w0), { wl, nRays: 2000, half: 3 });
  assert.ok(B.rms(r01, 2) > B.rms(r01, 1));
  const lg = B.fieldRays3d(B.lg(0, 1, w0), { wl, nRays: 4000, half: 3 }), r2 = lg.reduce((s, r) => s + r.o[1] ** 2 + r.o[2] ** 2, 0) / lg.length;
  rel(r2, w0 * w0, 0.04, '<r^2> of LG01 = (|l| + 1) w0^2 / 2');
  const t2 = lg.reduce((s, r) => s + (r.d[1] / r.d[0]) ** 2 + (r.d[2] / r.d[0]) ** 2, 0) / lg.length;
  rel(t2, (2 * wl * wl) / (2 * Math.PI ** 2 * w0 * w0), 0.05, '<theta^2> of LG01');
  assert.ok(lg.every((r) => Math.abs(r.d.reduce((s, v) => s + v * v, 0) - 1) < 1e-12));
});
test('deterministic: same request gives the same rays; equal weights', () => {
  const a = B.fieldRays2d(B.hg1(1, w0), { wl, nRays: 50, half: 3 }), b = B.fieldRays2d(B.hg1(1, w0), { wl, nRays: 50, half: 3 });
  assert.deepEqual(a, b); assert.ok(a.every((r) => r.I === 1));
  assert.equal(B.halton(1, 2), 0.5); close(B.halton(3, 3), 1 / 9, 1e-12);
});
test('through a lens: collimated HG_m focuses to rms size sigma_theta * f (wider for higher modes)', () => {
  const R = 8, lens = sphericalLens({ x: 0, R1: R, R2: -R, d: 0.5, ap: 1.4, n: 1.5 });   // long focal length keeps spherical aberration small
  const sizes = [0, 1, 2].map((m) => {
    const rays = B.fieldRays2d(B.hg1(m, w0), { wl, nRays: 800, half: 3, x0: -4 });
    const paths = trace(rays, surfacesOf([lens]), { extent: 20 });
    const at = paths.map((p) => { const a = p.pts.at(-2), b = p.pts.at(-1), xf = lens.f + 0.05, u = (xf - a[0]) / (b[0] - a[0]); return a[1] + u * (b[1] - a[1]); });
    const mean = at.reduce((s, v) => s + v, 0) / at.length;
    return Math.sqrt(at.reduce((s, v) => s + (v - mean) ** 2, 0) / at.length);
  });
  sizes.forEach((s, m) => rel(s, B.hgTheory(m, w0, wl).sigmaTheta * lens.f, 0.08, 'focus m=' + m));
  assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2]);
});
