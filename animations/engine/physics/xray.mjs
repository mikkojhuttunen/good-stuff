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

// ---- Laue method: a white beam (wave numbers kmin..kmax) on a fixed crystal ----
// Beam along bhat. A reciprocal lattice point G reflects the wave number k for which G lies on that wave's Ewald sphere: |k bhat + G| = k, i.e. k = -|G|^2 / (2 G . bhat),
// which needs G . bhat < 0. Returns null when the point never reflects. Units: any, k and G in the same unit (for example 2 pi / a).
export const laueK = (G, bhat) => { const d = G.reduce((s, g, i) => s + g * bhat[i], 0); return d < -1e-12 ? -G.reduce((s, g) => s + g * g, 0) / (2 * d) : null; };
// Rotate a 3D vector by ay about y, then by ax about x.
export const rotate3 = ([x, y, z], ax = 0, ay = 0) => {
  const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = -x * Math.sin(ay) + z * Math.cos(ay);
  return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)];
};
// Laue spots of a cubic crystal for a beam along +z (k in units of 2 pi / a). Every (h k l) in -hmax..hmax with a structure factor and a wave number in [kmin, kmax]
// gives { hkl, G, k, kp, I }: kp = k zhat + G is the scattered wave vector (|kp| = k). ff(N) is an optional falling form factor. Tilts ax, ay rotate the crystal.
export function laueSpots(basis, { kmin, kmax, hmax = 9, ax = 0, ay = 0, ff = (N) => Math.exp(-N / 40) }) {
  const out = [];
  for (let h = -hmax; h <= hmax; h++) for (let k = -hmax; k <= hmax; k++) for (let l = -hmax; l <= hmax; l++) {
    const N = h * h + k * k + l * l; if (!N) continue;
    const I = structureFactor3(h, k, l, basis) * ff(N); if (I < 1e-9) continue;
    const G = rotate3([h, k, l], ax, ay), kk = laueK(G, [0, 0, 1]); if (kk == null || kk < kmin || kk > kmax) continue;
    out.push({ hkl: [h, k, l], G, k: kk, kp: [G[0], G[1], G[2] + kk], I });
  }
  return out;
}

// ---- Glints: which grains reflect into a fixed direction (a sparkling powder, a snow field) ----
// A flat face (or a set of lattice planes) with unit normal n reflects a beam of direction b specularly: o = b - 2 (b.n) n. The glancing angle between beam and face is asin|b.n|
// and the scattering angle between b and o is twice that. For a flat mirror (snow crystal) every glancing angle reflects. For lattice planes the reflection must also be
// constructive: glancing angle = Bragg angle, sin(theta_B) = lambda / (2 d). braggWeight is 1 there and falls off with a width sigma (radians; mosaic spread, finite size).
const dot3 = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const specular = (b, n) => { const d = dot3(b, n); return b.map((v, i) => v - 2 * d * n[i]); };
export const glancing = (b, n) => Math.asin(Math.min(1, Math.abs(dot3(b, n))));
export const braggWeight = (theta, thetaB, sigma) => Math.exp(-(((theta - thetaB) / sigma) ** 2));
export const angleBetween = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot3(a, b) / Math.hypot(...a) / Math.hypot(...b))));
