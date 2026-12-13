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

// Two-dimensional square lattice, in-plane motion. Atoms mass m at (i a, j a); central springs K1 to the four nearest neighbours and
// K2 to the four diagonal neighbours (K2 gives the lattice shear stiffness, so transverse waves exist). k = [kx, ky] in units of 1/a.
// Dynamical matrix D(k) = sum over neighbour vectors R (one of each +-R pair) of 2 K R^R^ (1 - cos k.R) / m, a symmetric 2x2.
export function squareDynamicalMatrix([kx, ky], { K1 = 1, K2 = 0.5, m = 1 } = {}) {
  const nn = [[1, 0], [0, 1]], nnn = [[1, 1], [1, -1]];
  let a = 0, b = 0, d = 0;
  for (const [R, K] of [[nn, K1], [nnn, K2]]) for (const [rx, ry] of R) {
    const n2 = rx * rx + ry * ry, f = (2 * K * (1 - Math.cos(kx * rx + ky * ry))) / (m * n2);
    a += f * rx * rx; b += f * ry * ry; d += f * rx * ry;
  }
  return { a, b, d };
}
// The two branches at k: quasi-longitudinal (polarisation closest to k) and quasi-transverse, with unit polarisation vectors.
// For k along an axis or a diagonal they are exactly longitudinal and transverse; at other angles they are mixed.
export function squareModes(k, p = {}) {
  const { a, b, d } = squareDynamicalMatrix(k, p), mean = (a + b) / 2, r = Math.hypot((a - b) / 2, d), l1 = mean + r, l2 = Math.max(0, mean - r);
  const vec = (lam) => { let v = Math.abs(d) > 1e-12 ? [d, lam - a] : (Math.abs(lam - a) < Math.abs(lam - b) ? [1, 0] : [0, 1]); const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n]; };
  const kn = Math.hypot(k[0], k[1]) || 1, proj = (v) => Math.abs((v[0] * k[0] + v[1] * k[1]) / kn);
  let e1 = vec(l1), e2 = vec(l2), long1 = proj(e1) >= proj(e2);
  const sg = (v) => ((v[0] * k[0] + v[1] * k[1]) < 0 ? [-v[0], -v[1]] : v);
  const L = long1 ? { w: Math.sqrt(l1), e: sg(e1) } : { w: Math.sqrt(l2), e: sg(e2) }, T = long1 ? { w: Math.sqrt(l2), e: e2 } : { w: Math.sqrt(l1), e: e1 };
  return { omegaL: L.w, eL: L.e, omegaT: T.w, eT: T.e };
}
