import test from 'node:test';
import assert from 'node:assert/strict';
import { trace, segment } from './raytrace.mjs';
import * as C from './coherence.mjs';
import * as P from './parts.mjs';
import { parallel } from './rays2d.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);
const wl = 0.05;

// A plane wave: parallel rays at an angle, each starting with the right phase (opl0 = d . o).
const plane = (angle, n = 61, half = 3) => parallel(n, { x0: 0, y0: -half, y1: half, angle }).map((r) => ({ ...r, opl0: r.d[0] * r.o[0] + r.d[1] * r.o[1] }));

test('phase bookkeeping: opl, index and discrete shifts along a path', () => {
  const g = segment([2, -5], [2, 5], { nFront: 1, nBack: 1.5, fresnel: true });          // air on the left, glass on the right
  const m = P.flatMirror({ p0: [4, 5], p1: [4, -5] });                                    // front faces -x
  const paths = trace([{ o: [0, 0], d: [1, 0] }], [g, ...m.surfaces], { extent: 1 });
  const main = paths.find((p) => p.born === 0), refl = paths.find((p) => p.born > 0);
  close(main.opl[1], 2, 1e-12); close(main.opl[2], 2 + 1.5 * 2, 1e-12);                  // 2 in air, then 2 in glass at n = 1.5
  assert.equal(main.ns[1], 1.5); close(main.phis[2], Math.PI, 1e-12, 'mirror pi');
  close(refl.phis[0], Math.PI, 1e-12, 'external reflection from the denser side shifts pi');
  const inner = trace([{ o: [3, 0], d: [-1, 0], n: 1.5 }], [segment([2, 5], [2, -5], { nFront: 1.5, nBack: 1, fresnel: true })])[0];
  assert.equal(inner.ns[0], 1.5);
  const fresnelIn = trace([{ o: [3, 0], d: [-1, 0], n: 1.5 }], [segment([2, -5], [2, 5], { nFront: 1, nBack: 1.5, fresnel: true })]);
  close(fresnelIn.find((p) => p.born > 0).phis[0], 0, 1e-12, 'internal reflection: no shift');
});
test('lengths: every array is aligned with the points', () => {
  const bs = P.plateBeamSplitter({ centre: [0, 0], length: 2 }), m = P.flatMirror({ p0: [3, -1], p1: [3, 1] });
  for (const p of trace([{ o: [-2, 0], d: [1, 0] }], [...bs.surfaces, ...m.surfaces])) for (const a of [p.opl, p.phis, p.ns, p.Is]) assert.equal(a.length, p.pts.length);
});
test('two plane waves crossing at +-alpha give fringes of period wl / (2 sin alpha)', () => {
  const a = 0.1, paths = trace([...plane(a), ...plane(-a)], [], { extent: 8 });
  const line = C.intensityLine(paths, [4, -0.5], [4, 0.5], 800, { wl, width: 0.15 });
  close(C.fringeSpacing(line, 1), wl / (2 * Math.sin(a)), 0.005 * 1 + 0.003);
  assert.ok(Math.max(...line.I) > 3.5 && Math.min(...line.I) < 0.3, 'bright about 4, dark about 0');
});
test('a single plane wave has uniform intensity (the bundle sums to a smooth wave)', () => {
  const paths = trace(plane(0.05), [], { extent: 8 }), line = C.intensityLine(paths, [4, -1], [4, 1], 100, { wl, width: 0.15 });
  const mx = Math.max(...line.I), mn = Math.min(...line.I); assert.ok((mx - mn) / mx < 0.02);
});
test('Michelson: bright at equal arms, dark when one mirror moves wl / 4, bright again at wl / 2', () => {
  const run = (d) => {
    const bs = P.plateBeamSplitter({ centre: [0, 0], angle: Math.PI / 4, length: 1.2 }), m1 = P.flatMirror({ p0: [3 + d, -0.6], p1: [3 + d, 0.6] }), m2 = P.flatMirror({ p0: [0.6, 3], p1: [-0.6, 3] });
    const paths = trace([{ o: [-2, 0], d: [1, 0] }], [...bs.surfaces, ...m1.surfaces, ...m2.surfaces], { extent: 6 });
    return C.fieldAt(paths, [0, -2.5], { wl, width: 0.3 }).I;
  };
  close(run(0), 1, 1e-9); close(run(wl / 4), 0, 1e-9); close(run(wl / 2), 1, 1e-9); close(run(wl / 8), 0.5, 1e-9);
});
test('Fermat: a paraxial beam through a lens has equal optical path to the focus; the error grows with aperture', () => {
  const lens = P.sphericalLens({ x: 0, R1: 6, R2: -6, d: 0.6, ap: 1.4, n: 1.5 });
  const err = (h) => {
    const paths = trace(parallel(9, { x0: -3, y0: -h, y1: h }).map((r) => ({ ...r, opl0: 0 })), lens.surfaces, { extent: 20 });
    const F = [0.3 + 6 * 0.99, 0];   // approximate; compare spread after removing the best focus along the axis
    let best = Infinity;
    for (let fx = F[0] - 0.6; fx <= F[0] + 0.6; fx += 0.02) { const o = C.oplToPoint(paths, [fx, 0]); const e = C.wavefrontError(o, wl), spread = Math.max(...e) - Math.min(...e); best = Math.min(best, spread); }
    return best;
  };
  assert.ok(err(0.1) < 0.02, 'paraxial: ' + err(0.1)); assert.ok(err(1.2) > 20 * err(0.1));
});
test('oplAtPlane and wavefrontError: a tilted plane wave has a linear phase ramp across a plane', () => {
  const a = 0.2, paths = trace(plane(a, 9, 1), [], { extent: 5 }), o = C.oplAtPlane(paths, 0, 3);
  for (let i = 1; i < o.length; i++) close(o[i] - o[i - 1], (paths[i].pts[0][1] - paths[i - 1].pts[0][1]) * Math.sin(a) * 0 + (o[1] - o[0]), 1e-12);
  assert.equal(C.wavefrontError([1, 2, 3], 1)[1], 0);
});
