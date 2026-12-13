// xray: kinematic X-ray diffraction from a crystal, pure functions (lengths in the same unit; lambda = wavelength).
//   Bragg: waves from neighbouring planes (spacing d) add up when 2 d sin(theta) = n lambda.
//   Laue: the scattering vector q = k' - k equals a reciprocal lattice vector G; in 2D, G = (h, k) 2 pi / a for a square lattice, plane spacing d = a / sqrt(h^2 + k^2).
//   Basis: atoms j with scattering strength f_j at fractional positions (u_j, v_j) in the cell. Structure factor S(h, k) = sum_j f_j exp(2 pi i (h u_j + k v_j));
//   the spot (h, k) has intensity ~ |S|^2 (times an atomic form factor that falls with |G|, left to the caller).
import { grating } from './diffraction.mjs';

export const dSpacing = (h, k, a = 1) => a / Math.hypot(h, k);
export const braggAngle = (d, lambda, n = 1) => (n * lambda <= 2 * d ? Math.asin((n * lambda) / (2 * d)) : NaN);
// Normalised intensity from N parallel planes with spacing d at glancing angle theta: [sin(N phi / 2) / (N sin(phi / 2))]^2, phi = 4 pi d sin(theta) / lambda.
// It equals the grating formula with period 2 d (path difference per plane 2 d sin(theta)) and no single-slit envelope.
export const braggPlanes = (theta, { d, lambda, N }) => grating(Math.sin(theta), { a: 1e-9, d: 2 * d, lambda, N });

// basis: [{ f, u, v }, ...]; returns [re, im].
export function structureFactor(h, k, basis) {
  let re = 0, im = 0; for (const { f, u, v } of basis) { const ph = 2 * Math.PI * (h * u + k * v); re += f * Math.cos(ph); im += f * Math.sin(ph); }
  return [re, im];
}
export const spotIntensity = (h, k, basis) => { const [re, im] = structureFactor(h, k, basis); return re * re + im * im; };
// The phasors of the basis atoms for a reflection (h, k): [{ f, phase }], phase in radians; their vector sum is the structure factor.
export const phasors = (h, k, basis) => basis.map(({ f, u, v }) => ({ f, phase: 2 * Math.PI * (h * u + k * v) }));
// Square lattice with a two-atom basis (A at the origin with strength fA, B at (u, v) with fB): the common case of the animations.
export const twoAtomBasis = (fA, fB, u, v) => [{ f: fA, u: 0, v: 0 }, { f: fB, u, v }];

// ---- 3D cubic crystals: powder diffraction and the Ewald construction ----
// Conventional cubic cell with a basis [{ f, x, y, z }] (fractions of the cell edge a).
export const structureFactor3 = (h, k, l, basis) => {
  let re = 0, im = 0; for (const { f, x, y, z } of basis) { const ph = 2 * Math.PI * (h * x + k * y + l * z); re += f * Math.cos(ph); im += f * Math.sin(ph); }
  return re * re + im * im;
};
const FCC = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
export const CUBIC = {
  sc: [{ f: 1, x: 0, y: 0, z: 0 }],
  bcc: [{ f: 1, x: 0, y: 0, z: 0 }, { f: 1, x: 0.5, y: 0.5, z: 0.5 }],
  fcc: FCC.map(([x, y, z]) => ({ f: 1, x, y, z })),
  // NaCl: fcc lattice with a two-atom basis, A at 0 and B at (1/2, 0, 0); strengths 1 and fB
  nacl: (fB = 0.6) => [...FCC.map(([x, y, z]) => ({ f: 1, x, y, z })), ...FCC.map(([x, y, z]) => ({ f: fB, x: x + 0.5, y, z }))],
  // Zinc blende (ZnS, GaAs) and diamond (Si, Ge, C; fB = 1): fcc lattice with a two-atom basis, A at 0 and B at (1/4, 1/4, 1/4); strengths 1 and fB
  zincblende: (fB = 0.6) => [...FCC.map(([x, y, z]) => ({ f: 1, x, y, z })), ...FCC.map(([x, y, z]) => ({ f: fB, x: x + 0.25, y: y + 0.25, z: z + 0.25 }))],
  // CsCl: simple cubic lattice with a two-atom basis, A at 0 and B at (1/2, 1/2, 1/2)
  cscl: (fB = 0.6) => [{ f: 1, x: 0, y: 0, z: 0 }, { f: fB, x: 0.5, y: 0.5, z: 0.5 }],
};
// Powder pattern of a cubic crystal: reflections h, k, l in -hmax..hmax grouped by N = h^2 + k^2 + l^2 (same plane spacing d = a / sqrt(N), same ring).
// Returns [{ N, I, twoTheta, hkl }] for the shells with sin(theta) = lambdaOverA sqrt(N) / 2 <= 1 and I > 0, I summed over all (h, k, l) of the shell (this includes the multiplicity),
// hkl the first reflection of the shell with h >= k >= l >= 0. ff(N) is an optional falling form factor.
export function powderShells(basis, { lambdaOverA, hmax = 7, ff = (N) => Math.exp(-N / 25) }) {
  const shells = new Map();
  for (let h = -hmax; h <= hmax; h++) for (let k = -hmax; k <= hmax; k++) for (let l = -hmax; l <= hmax; l++) {
    const N = h * h + k * k + l * l; if (N === 0 || (lambdaOverA * Math.sqrt(N)) / 2 > 1) continue;
    const I = structureFactor3(h, k, l, basis) * ff(N); if (I < 1e-9) continue;
    const s = shells.get(N) || { N, I: 0, hkl: null }; s.I += I;
    const a = [Math.abs(h), Math.abs(k), Math.abs(l)].sort((p, q) => q - p); if (!s.hkl || a.join() > s.hkl.join()) s.hkl = a; shells.set(N, s);
  }
  return [...shells.values()].sort((p, q) => p.N - q.N).map((s) => ({ ...s, twoTheta: 2 * Math.asin((lambdaOverA * Math.sqrt(s.N)) / 2) }));
}

// Ewald construction in a plane. The incident wave vector k_in = (k, 0) ends at the reciprocal origin O; the Ewald circle has radius k and centre C = (-k, 0).
// A reciprocal lattice point G (rotated by alpha) lies on the circle when |G - C| = k; then the scattered wave vector is k' = G + k_in (from C to G).
export const ewaldDistance = (G, k) => Math.abs(Math.hypot(G[0] + k, G[1]) - k);
export const rotate = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
// Angles at which a point of length g sits exactly on the circle: cos(alpha) = -g / (2k) with alpha measured from the point's own direction... returns the two lab angles.
export const ewaldAngles = (g, k) => (g > 0 && g <= 2 * k ? [Math.acos(-g / (2 * k)), -Math.acos(-g / (2 * k))] : []);
