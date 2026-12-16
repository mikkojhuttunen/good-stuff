// multiscatter: Monte Carlo of polarised sunlight in a plane-parallel Rayleigh atmosphere over a Lambertian ground. Pure functions, no DOM, seeded.
// The polarisation of every photon is a 3 x 3 real symmetric "coherency" tensor C (trace 1) of the transverse electric field. A Rayleigh scattering into direction d' turns C into P C P (P = 1 - d' d'^T), and the
// probability density of that direction is (3 / 8 pi)(1 - d'^T C d'): for unpolarised light this is the usual (3 / 16 pi)(1 + cos^2 gamma). Each scattering event adds, by local estimation, its contribution to the
// sky radiance in every requested view direction (attenuated by the path to the ground), sorted into four classes: one, two, three or more scatterings in the air alone, and light that has been reflected by the ground at least once.
// Geometry: z up, the sun in the plane x = 0 at elevation h (direction of the sunlight (0, -cos h, -sin h)); a view direction n has zenith angle zeta and azimuth phi from the sun's azimuth: n = (sin zeta sin phi, sin zeta cos phi, cos zeta).
// Result per view: classes[k] (k = 0, 1, 2: scatterings 1, 2, 3+ without the ground; k = 3: via the ground) = { I, Q, U } with the field components in the local frame a = d n / d zeta (down towards the horizon) and b = horizontal:  I = Taa + Tbb, Q = Tbb - Taa, U = 2 Tab.
// Q > 0: field across the plane through the zenith and the view direction ("normal" polarisation, as in single scattering for the principal plane); Q < 0: the reversed sign near the neutral points.
import { rng } from '../../core.mjs';

const D2R = Math.PI / 180;
export function simulate({ tau = 0.1, albedo = 0.2, h = 20, photons = 60000, seed = 1, views = [] } = {}) {
  const R = rng(seed), sinh = Math.sin(h * D2R), cosh = Math.cos(h * D2R);
  const V = views.map(([zeta, phi]) => {
    const z = zeta * D2R, p = phi * D2R, n = [Math.sin(z) * Math.sin(p), Math.sin(z) * Math.cos(p), Math.cos(z)], a = [Math.cos(z) * Math.sin(p), Math.cos(z) * Math.cos(p), -Math.sin(z)], b = [Math.cos(p), -Math.sin(p), 0];
    return { n, a, b, att: 1 / Math.max(n[2], 1e-3), out: [0, 1, 2, 3].map(() => [0, 0, 0]) };   // out[order] = [Taa, Tbb, Tab, count]
  });
  const quad = (C, u, v) => { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += u[i] * C[i][j] * v[j]; return s; };
  const proj = (d) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - d[i] * d[j]));
  const unpol = (d) => proj(d).map((r) => r.map((x) => x / 2));
  const mulPCP = (P, C) => { const T = [0, 1, 2].map((i) => [0, 1, 2].map((j) => P[i][0] * C[0][j] + P[i][1] * C[1][j] + P[i][2] * C[2][j])); return [0, 1, 2].map((i) => [0, 1, 2].map((j) => T[i][0] * P[0][j] + T[i][1] * P[1][j] + T[i][2] * P[2][j])); };
  const K = 3 / (8 * Math.PI);
  for (let ip = 0; ip < photons; ip++) {
    let d = [0, -cosh, -sinh], C = unpol(d), W = 1, t = 0, order = 0, first = true, grounded = false;
    for (let guard = 0; guard < 60; guard++) {
      const u = first ? (ip + R()) / photons : R(); first = false;
      const delta = -Math.log(1 - u * (1 - 1e-12)), tn = t + delta * -d[2];
      if (tn < 0) break;                                                                // leaves through the top
      if (tn > tau) {                                                                   // reaches the ground: Lambertian, unpolarised
        W *= albedo; if (W < 1e-6) break; t = tau; grounded = true;
        const r = Math.sqrt(R()), f = 2 * Math.PI * R(); d = [r * Math.cos(f), r * Math.sin(f), Math.sqrt(1 - r * r)]; C = unpol(d); continue;
      }
      t = tn; order++;
      const oi = grounded ? 3 : Math.min(order, 3) - 1;
      for (const v of V) {                                                              // local estimation into every view direction
        if (v.n[2] <= 1e-3) continue;
        const w = W * K * Math.exp(-(tau - t) * v.att), o = v.out[oi];
        // the view direction n is perpendicular to a and b, and P a = a for d' = -n, so the components of P C P in (a, b) are those of C
        o[0] += w * quad(C, v.a, v.a); o[1] += w * quad(C, v.b, v.b); o[2] += w * quad(C, v.a, v.b);
      }
      // next direction: uniform on the sphere, weighted by the polarised phase function
      const cz = 2 * R() - 1, sz = Math.sqrt(1 - cz * cz), f = 2 * Math.PI * R(), dn = [sz * Math.cos(f), sz * Math.sin(f), cz], q = 1 - quad(C, dn, dn);
      W *= 1.5 * q; if (q < 1e-9) break; C = mulPCP(proj(dn), C).map((r) => r.map((x) => x / q)); d = dn;
    }
  }
  return V.map((v) => v.out.map((o) => { const Taa = o[0] / photons, Tbb = o[1] / photons, Tab = o[2] / photons; return { I: Taa + Tbb, Q: Tbb - Taa, U: 2 * Tab }; }));
}

// One photon path for a drawing, in the vertical plane through the sun: vertices { y, t, kind } with y the horizontal optical distance towards the sun's azimuth and t the optical depth below the top (0 .. tau).
// kind: 'start', 'scatter', 'ground', 'exit-top'. The random numbers are fixed per step, so the path changes continuously with tau and h.
export function tracePath({ tau = 0.3, albedo = 0.2, h = 30, seed = 1 } = {}) {
  const R = rng(seed), blk = Array.from({ length: 24 }, () => [R(), R(), R(), R(), R(), R()]), sinh = Math.sin(h * D2R), cosh = Math.cos(h * D2R);
  let d = [0, -cosh, -sinh], y = 0, t = 0, order = 0; const v = [{ y: 0, t: 0, kind: 'start', order: 0 }];
  for (let i = 0; i < 24; i++) {
    const b = blk[i], delta = -Math.log(1 - b[0] * (1 - 1e-12)), tn = t + delta * -d[2];
    if (tn < 0) { const f = (0 - t) / (tn - t); v.push({ y: y + f * delta * d[1], t: 0, kind: 'exit-top', order }); break; }
    if (tn > tau) {
      const f = (tau - t) / (tn - t); y += f * delta * d[1]; t = tau; v.push({ y, t, kind: 'ground', order });
      if (b[1] > albedo) break;
      const r = Math.sqrt(b[2]), ph = 2 * Math.PI * b[3]; d = [r * Math.cos(ph), r * Math.sin(ph), Math.sqrt(1 - r * r)]; continue;
    }
    y += delta * d[1]; t = tn; order++; v.push({ y, t, kind: 'scatter', order });
    const cz = 2 * b[4] - 1, sz = Math.sqrt(1 - cz * cz), ph = 2 * Math.PI * b[5]; d = [sz * Math.cos(ph), sz * Math.sin(ph), cz];
  }
  return v;
}
