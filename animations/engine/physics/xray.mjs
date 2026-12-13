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
