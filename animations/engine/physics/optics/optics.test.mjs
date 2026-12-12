import test from 'node:test';
import assert from 'node:assert/strict';
import { trace, crossing, segment, plane, sphereCap, fresnelR, refractDir, unit, dot } from './raytrace.mjs';
import * as R1 from './rays1d.mjs';
import { parallel, fan, rayAt, pathsSvg } from './rays2d.mjs';
import * as R3 from './rays3d.mjs';
import * as P from './parts.mjs';
import * as G from './gaussian.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);
const D = (deg) => (deg * Math.PI) / 180;

// ---- 1D ------------------------------------------------------------------------------------------
test('1D: thin lens imaging, 2f-2f gives m = -1; two lenses combine as 1/f1 + 1/f2 - d/(f1 f2)', () => {
  const M = R1.thinLens(5), im = R1.image(M, 10);
  close(im.sImage, 10, 1e-12); close(im.m, -1, 1e-12);
  const S = R1.system(R1.thinLens(8), R1.free(3), R1.thinLens(6));
  close(1 / R1.efl(S), 1 / 8 + 1 / 6 - 3 / 48, 1e-12);
});
test('1D: thick lens focal length equals the lensmaker equation; flat-convex f = R / (n - 1)', () => {
  const lens = { R1: 10, R2: -10, d: 1, n: 1.5 };
  close(R1.efl(R1.thickLens(lens)), R1.lensmaker(lens), 1e-9);
  close(R1.lensmaker({ R1: 5, R2: Infinity, n: 1.5 }), 10, 1e-12);
});
test('1D: parallel ray through a thin lens crosses the axis at f; propagate returns each stage', () => {
  const st = R1.propagate([1, 0], [R1.thinLens(4), R1.free(4)]);
  close(st[1][0], 0, 1e-12); assert.equal(st.length, 2);
  close(R1.backFocalDistance(R1.thickLens({ R1: 10, R2: -10, d: 1, n: 1.5 })), 9.8305, 1e-3);
});

// ---- 2D tracer -----------------------------------------------------------------------------------
test('2D: Snell refraction at a flat interface and total internal reflection', () => {
  const s = segment([0, -5], [0, 5], { nFront: 1, nBack: 1.5 });   // front normal is (-1, 0): air on the left
  const a = D(30), path = trace([rayAt([-2, -2 * Math.tan(a)], a)], [s], { extent: 5 })[0], d = path.d;
  close(Math.sin(Math.atan2(d[1], d[0])), Math.sin(a) / 1.5, 1e-12);
  const g = segment([0, -5], [0, 5], { nFront: 1.5, nBack: 1 });   // glass on the left, leaving into air
  const t = trace([rayAt([-2, 0], D(60))], [g])[0];
  assert.equal(t.hits.length, 1); assert.ok(t.d[0] < 0, 'totally reflected back');                 // 60 degrees in glass is past the 41.8 degree critical angle
});
test('2D: flat mirror obeys the law of reflection; the ray stays deterministic', () => {
  const m = P.flatMirror({ p0: [0, -2], p1: [0, 2] }), r = rayAt([-3, -3 * Math.tan(D(20))], D(20));
  const a = trace([r], P.surfacesOf([m])), b = trace([r], P.surfacesOf([m]));
  assert.deepEqual(a, b); close(Math.atan2(a[0].d[1], a[0].d[0]), D(160), 1e-12);
});
test('2D: spherical mirror focuses paraxial rays at R/2; marginal rays focus nearer (spherical aberration)', () => {
  const m = P.sphericalMirror({ x: 0, R: 2, ap: 0.9 });
  const paths = trace(parallel(1, { x0: -3, y0: 0.01, y1: 0.01 }), m.surfaces).concat(trace(parallel(1, { x0: -3, y0: 0.8, y1: 0.8 }), m.surfaces));
  const f0 = crossing(paths[0], 1, 0)[0], f1 = crossing(paths[1], 1, 0)[0];
  close(f0, -1, 1e-3); assert.ok(f1 > f0, 'marginal focus is nearer the mirror: ' + f1);
  assert.ok(Math.abs(f1 - m.focus[0]) > 0.02, 'marginal differs from paraxial');
});
test('2D: biconvex lens focuses a paraxial beam at the lensmaker focal length', () => {
  const lens = P.sphericalLens({ x: 0, R1: 4, R2: -4, d: 0.2, ap: 0.6, n: 1.5 });
  close(lens.f, R1.lensmaker({ R1: 4, R2: -4, d: 0.2, n: 1.5 }), 1e-9);
  const paths = trace(parallel(1, { x0: -3, y0: 0.01, y1: 0.01 }), lens.surfaces, { extent: 30 });
  const fx = crossing(paths[0], 1, 0)[0], back = R1.backFocalDistance(R1.thickLens({ R1: 4, R2: -4, d: 0.2, n: 1.5 }));
  close(fx, 0.1 + back, 0.03);
  const marg = trace(parallel(1, { x0: -3, y0: 0.55, y1: 0.55 }), lens.surfaces, { extent: 30 });
  assert.ok(crossing(marg[0], 1, 0)[0] < fx - 0.1, 'marginal ray crosses closer to the lens');
});
test('2D: plano-convex lens: lens rim absorbs rays that hit the edge; diverging lens spreads rays', () => {
  const lens = P.sphericalLens({ x: 0, R1: -5, R2: 5, d: 0.1, ap: 0.5 });
  assert.ok(lens.f < 0);
  const p = trace(parallel(1, { x0: -2, y0: 0.2, y1: 0.2 }), lens.surfaces)[0];
  assert.ok(p.d[1] > 0, 'moves away from the axis');
  const hit = trace([rayAt([0.05, 2], D(-90))], lens.surfaces)[0];
  assert.equal(hit.end, 'absorbed');
});
test('2D: plate beamsplitter splits 50/50 and conserves intensity when R + T = 1', () => {
  const bs = P.plateBeamSplitter({ centre: [0, 0], angle: D(45), length: 2, R: 0.3, T: 0.7 });
  const paths = trace([rayAt([-2, 0], 0)], bs.surfaces);
  assert.equal(paths.length, 2);
  close(paths.reduce((s, p) => s + p.I, 0), 1, 1e-12);
  const refl = paths.find((p) => p.I < 0.5);
  close(refl.I, 0.3, 1e-12); close(Math.abs(refl.d[1]), 1, 1e-12);   // 45 degree plate turns the beam by 90 degrees
});
test('2D: cube beamsplitter: transmitted and reflected beams leave through the faces; n = 1 glass leaves directions unchanged', () => {
  const cube = P.cubeBeamSplitter({ centre: [0, 0], size: 2, n: 1, R: 0.5, T: 0.5 });
  const paths = trace([rayAt([-4, 0.3], 0)], cube.surfaces);
  assert.equal(paths.length, 2);
  const dirs = paths.map((p) => p.d.map((v) => Math.round(v * 1e6) / 1e6)).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(dirs.map((d) => d.map(Math.abs)), [[0, 1], [1, 0]]);
  const glass = P.cubeBeamSplitter({ centre: [0, 0], size: 2, n: 1.5 });
  const g = trace([rayAt([-4, 0.3], 0)], glass.surfaces);
  assert.equal(g.length, 2); close(g.reduce((s, p) => s + p.I, 0), 1, 1e-12);
});
test('2D: prism minimum deviation matches 2 asin(n sin(A/2)) - A; blue bends more than red', () => {
  const n = 1.5, A = D(60), dmin = 2 * Math.asin(n * Math.sin(A / 2)) - A;
  const pr = P.prism({ centre: [0, 0], apex: A, height: 2, n });
  // minimum deviation: incidence asin(n sin(A/2)) on the left face (outward normal at 150 degrees) means a ray rising at 18.59 degrees
  const alpha = Math.asin(n * Math.sin(A / 2)) - A / 2, mid = [-Math.tan(A / 2), 1 / 3], dir = [Math.cos(alpha), Math.sin(alpha)];
  const start = [mid[0] - 3 * dir[0], mid[1] - 3 * dir[1]];
  const path = trace([{ o: start, d: dir }], pr.surfaces)[0];
  assert.equal(path.hits.length, 2);
  close(Math.atan2(path.d[1], path.d[0]), alpha - dmin, 1e-9);
  const disp = P.prism({ centre: [0, 0], apex: A, height: 2, n: P.cauchy(1.5, 0.005) });
  const red = trace([{ o: start, d: dir, wl: 0.65 }], disp.surfaces)[0], blue = trace([{ o: start, d: dir, wl: 0.45 }], disp.surfaces)[0];
  assert.ok(Math.atan2(blue.d[1], blue.d[0]) < Math.atan2(red.d[1], red.d[0]), 'blue is deviated further down');
});
test('Fresnel: normal incidence R = ((n - 1) / (n + 1))^2; fresnel surface sends a weaker reflected child', () => {
  close(fresnelR(1, 1, 1, 1.5), 0.04, 1e-12);
  const s = segment([0, -5], [0, 5], { nFront: 1, nBack: 1.5, fresnel: true });
  const paths = trace([rayAt([-1, 0], 0)], [s]);
  assert.equal(paths.length, 2); close(paths.reduce((a, p) => a + p.I, 0), 1, 1e-12);
  assert.equal(refractDir(unit([1, 0]), [-1, 0], 1, 1.5).cost, 1);
});
test('a lens whose aperture exceeds what its thickness allows is refused', () => {
  assert.throws(() => P.sphericalLens({ R1: 3, R2: -3, d: 0.1, ap: 1.2 }), /aperture too large/);
  assert.throws(() => R3.sphericalLens({ R1: 3, R2: -3, d: 0.1, ap: 1.2 }), /aperture too large/);
});
test('2D parts draw SVG and fan/pathsSvg produce markup', () => {
  const tf = ([x, y]) => [100 + 50 * x, 100 - 50 * y];
  const parts = [P.sphericalLens({ R1: 3, R2: -3 }), P.flatMirror({ p0: [2, -1], p1: [2, 1] }), P.plateBeamSplitter({}), P.cubeBeamSplitter({}), P.prism({}), P.sphericalMirror({ x: 3 })];
  for (const p of parts) assert.match(p.draw(tf, {}), /^<path/);
  const paths = trace(fan([-3, 0], 5, -0.2, 0.2), P.surfacesOf(parts.slice(0, 1)));
  assert.match(pathsSvg(paths, tf), /<path/);
});

// ---- 3D ------------------------------------------------------------------------------------------
test('3D: refraction vector law and a paraxial spherical lens focus at the lensmaker distance', () => {
  const s = plane([0, 0, 0], [-1, 0, 0], { nFront: 1, nBack: 1.5 }), a = D(30);
  const p = trace([{ o: [-1, -Math.tan(a), 0], d: [Math.cos(a), Math.sin(a), 0] }], [s], { extent: 3 })[0];
  close(p.d[1], Math.sin(a) / 1.5, 1e-12);
  const lens = R3.sphericalLens({ x: 0, R1: 4, R2: -4, d: 0.2, ap: 0.6, n: 1.5 }), scr = R3.screen(0.1 + R1.backFocalDistance(R1.thickLens({ R1: 4, R2: -4, d: 0.2, n: 1.5 })));
  const paths = trace(R3.beam(1, { x0: -3, rMax: 0.02 }), [...lens, scr], { extent: 30 });
  const sp = R3.spots(paths, lens.length);
  assert.equal(sp.length, 7); assert.ok(R3.rmsRadius(sp) < 2e-3, 'tight focus ' + R3.rmsRadius(sp));
});
test('3D: spherical aberration grows with aperture; hexapolar bundle sizes', () => {
  assert.equal(R3.beam(3).length, 1 + 6 + 12 + 18); assert.equal(R3.cone([0, 0, 0], 2, 0.1).length, 19);
  const lens = R3.sphericalLens({ x: 0, R1: 4, R2: -4, d: 0.6, ap: 1.2, n: 1.5 }), fx = 0.3 + R1.backFocalDistance(R1.thickLens({ R1: 4, R2: -4, d: 0.6, n: 1.5 })), scr = R3.screen(fx);
  const rms = (r) => R3.rmsRadius(R3.spots(trace(R3.beam(3, { x0: -3, rMax: r }), [...lens, scr], { extent: 30 }), lens.length));
  assert.ok(rms(1.0) > 10 * rms(0.2));
});
test('3D: a ray hitting the lens rim is absorbed; mirror reflects with the vector law; project is orthographic', () => {
  const lens = R3.sphericalLens({ x: 0, R1: 4, R2: -4, d: 0.2, ap: 0.5 });
  assert.equal(trace([{ o: [0, 2, 0], d: [0, -1, 0] }], lens)[0].end, 'absorbed');
  const m = sphereCap([0, 0, 0], 1, { type: 'mirror' }), r = trace([{ o: [-3, 0.5, 0], d: [1, 0, 0] }], [m])[0];
  close(dot(r.d, r.d), 1, 1e-12); close(r.d[0], -0.5, 1e-12);
  const [u, v] = R3.project([1, 2, 0], { yaw: 0, pitch: 0 }); assert.deepEqual([u, v], [1, 2]);
});

// ---- Gaussian beams ------------------------------------------------------------------------------
test('Gaussian: Rayleigh range, w(zR) = sqrt(2) w0, divergence, Gouy phase', () => {
  const b = G.beam({ w0: 0.5e-3, wl: 633e-9 });
  close(b.zR, Math.PI * 0.25e-6 / 633e-9, 1e-9); close(b.w(b.zR), b.w0 * Math.SQRT2, 1e-12);
  close(b.gouy(b.zR), Math.PI / 4, 1e-12); close(b.R(b.zR), 2 * b.zR, 1e-9);
  close(b.divergence, 633e-9 / (Math.PI * 0.5e-3), 1e-12); close(b.intensity(b.w0, 0), Math.exp(-2), 1e-12);
  const m2 = G.beam({ w0: 0.5e-3, wl: 633e-9, M2: 2 }); close(m2.zR, b.zR / 2, 1e-9);
});
test('Gaussian: free propagation via ABCD equals the closed form; lens focusing matches Self formulas', () => {
  const b = G.beam({ w0: 1e-3, wl: 1e-6 }), r = G.through(b, R1.free(5));
  close(r.w, b.w(5), 1e-12); close(r.R, b.R(5), 1e-6);
  const f = 0.2, s = 0.5, M = R1.system(R1.free(s), R1.thinLens(f)), out = G.through(b, M), cf = G.focusWithLens({ w0: 1e-3, wl: 1e-6, s, f });
  close(out.w0, cf.w0, 1e-12); close(out.zToWaist, cf.s, 1e-9);
  const tight = G.focusWithLens({ w0: 5e-3, wl: 1e-6, s: 20, f: 0.1 }); assert.ok(tight.w0 < 1e-4);
});
test('Gaussian: symmetric resonator eigenmode and stability', () => {
  const R = 1, L = 1.2, wl = 1e-6, M = R1.system(R1.free(L / 2), R1.mirror(R), R1.free(L), R1.mirror(R), R1.free(L / 2));
  const mode = G.resonatorMode(M, wl);
  close(mode.q.re, 0, 1e-12); close(mode.w, Math.sqrt((wl / (2 * Math.PI)) * Math.sqrt(L * (2 * R - L))), 1e-12);
  assert.equal(G.resonatorMode(R1.system(R1.free(3), R1.mirror(1), R1.free(3), R1.mirror(1)), wl), null);
  assert.equal(G.stability(1, 1, 1.2).stable, true); assert.equal(G.stability(1, 1, 2.5).stable, false);
  const o = G.outline(G.beam({ w0: 1, wl: 1 }), -2, 2, 10); assert.equal(o.up.length, 11);
});
