// lattice: normal modes and dispersion of one-dimensional atomic chains (pure functions; k is in units of 1/a, a = lattice constant).
//   monatomic chain, both ends fixed: ode.chainModeShape / chainModeOmega (in ode.mjs)
//   monatomic chain, one end fixed and one free ("half open"): fixedFreeShape, fixedFreeOmega
//   infinite monatomic chain: monoOmega
//   diatomic chain (masses m1, m2, spring K, cell length a, neighbour distance a/2): diatomicOmega, diatomicAmplitudes
// Units: K = m = 1 gives omega in sqrt(K/m).

export const monoOmega = (k, K = 1, m = 1) => 2 * Math.sqrt(K / m) * Math.abs(Math.sin(k / 2));

// Atoms 1..N, atom 0 fixed (u0 = 0), atom N free (u(N+1) = u(N)). Allowed theta = (2n - 1) pi / (2N + 1), n = 1..N.
export const fixedFreeTheta = (N, n) => ((2 * n - 1) * Math.PI) / (2 * N + 1);
export const fixedFreeShape = (N, n) => Array.from({ length: N }, (_, j) => Math.sin((j + 1) * fixedFreeTheta(N, n)));
export const fixedFreeOmega = (N, n, K = 1, m = 1) => 2 * Math.sqrt(K / m) * Math.sin(fixedFreeTheta(N, n) / 2);

// Diatomic chain. Atom type 1 (mass m1) sits at s*a, type 2 (mass m2) at s*a + a/2.
// m1 u'' = -K (2 u - v_s - v_{s-1}),  m2 v'' = -K (2 v - u_s - u_{s+1}). Both branches at wave number k in [-pi, pi].
export function diatomicOmega(k, { K = 1, m1 = 1, m2 = 2 } = {}) {
  const s = K * (1 / m1 + 1 / m2), d = Math.sqrt(Math.max(0, s * s - (4 * K * K * Math.sin(k / 2) ** 2) / (m1 * m2)));
  return { acoustic: Math.sqrt(Math.max(0, s - d)), optical: Math.sqrt(s + d) };
}
// Amplitudes [u, v] of the two atom types for a plane wave cos(k x - omega t), x = true atom position, scaled so the larger is 1.
// From (2K - m1 w^2) u = 2K cos(k/2) v and (2K - m2 w^2) v = 2K cos(k/2) u; the better-conditioned pair is used (zone edge).
export function diatomicAmplitudes(k, omega, { K = 1, m1 = 1, m2 = 2 } = {}) {
  const c = 2 * K * Math.cos(k / 2), A = [c, 2 * K - m1 * omega * omega], B = [2 * K - m2 * omega * omega, c];   // [u, v] proportional to A (as [c*? ...]) or B
  const p = Math.hypot(...A) >= Math.hypot(...B) ? [A[0], A[1]] : [B[0], B[1]];
  const m = Math.max(Math.abs(p[0]), Math.abs(p[1])) || 1;
  return [p[0] / m, p[1] / m];
}
