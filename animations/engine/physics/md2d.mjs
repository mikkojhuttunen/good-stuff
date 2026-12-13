// physics/md2d: a small molecular-dynamics model of a 2D close-packed crystal under shear, for the plastic-deformation scenes.
//   Atoms interact by a Lennard-Jones pair force (force-shifted at 2.5 sigma). Lattice constant a = 1 (A0 below), epsilon = 1, mass = 1.
//   Periodic in x. The bottom two rows are held, the top two rows are pushed sideways at a chosen speed (the applied slip d, in units of
//   the Burgers vector b = a); the force they feel gives the shear stress tau (force per length, epsilon / a^2).
//   Cases: a perfect crystal, an edge dislocation (one extra half row in the upper half), plus a vacancy and/or a larger impurity atom
//   placed on the slip plane in the path of the dislocation (or anywhere in a perfect crystal).
// Pure and deterministic: no clock; noise comes from a seeded rng that is passed in. Tests: md2d.test.mjs.

import { rng, normal } from './stochastic.mjs';

export const A0 = 0.9885;                         // equilibrium nearest-neighbour distance of this truncated potential (a)
export const SIGMA = Math.pow(2, -1 / 6);         // LJ sigma for the unit pair distance
const RCUT = 2.5 * SIGMA;
export const G_MODEL = 40;                        // shear modulus of the model crystal (epsilon / a^2), measured about 41 to 45, tau / gamma with gamma = slip / height between the rigid rows

// Pair force magnitude (positive = repulsive) for size scale sg (sigma factor) and well depth ep, force-shifted so it is 0 at the cutoff.
function pairF(r, sg, ep) {
  const s = (SIGMA * sg) / r, s6 = s * s * s * s * s * s, sc = (SIGMA * sg) / (RCUT * sg), c6 = sc ** 6;
  return ep * (24 / r * (2 * s6 * s6 - s6) - 24 / (RCUT * sg) * (2 * c6 * c6 - c6));
}

// kind: 'perfect' | 'dislocation'; opts: { cols, rows, kind, vacancy (bool), impurity (bool), impuritySize, seed, T }
// Returns the system object. Rows are counted from the bottom; the glide plane is between row rows/2 - 1 and rows/2.
export function createCrystal(opts = {}) {
  const o = { cols: 20, rows: 12, kind: 'perfect', vacancy: false, impurity: false, impuritySize: 1.2, impurityBond: 1, interstitial: 0, vacancyShift: 0, obstacleX: null, seed: 1, ...opts };
  const N = o.cols, rows = o.rows, half = rows / 2, hy = (A0 * Math.sqrt(3)) / 2, dis = o.kind === 'dislocation';
  const L = dis ? (N + 0.5) * A0 : N * A0, X = [], Y = [], T = [], R = [];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 0.5, n = dis && r >= half ? N + 1 : N, sp = L / n;
    for (let i = 0; i < n; i++) { X.push((i + off) * sp); Y.push(r * hy); R.push(r); T.push(r < 2 ? 1 : r >= rows - 2 ? 2 : 0); }
  }
  if (o.interstitial) {   // extra atom in a triangular hole just above row half - 1, near the middle of the cell (size < 1: a small foreign atom)
    const r0 = half - 1, tx = (o.obstacleX == null ? 0.5 : o.obstacleX) * L; let b = 0, bd = 1e9;
    for (let i = 0; i < X.length; i++) if (R[i] === r0) { const d = Math.abs(X[i] + 0.5 * (L / N) - tx); if (d < bd) { bd = d; b = i; } }
    X.push(X[b] + 0.5 * (L / N)); Y.push(Y[b] + hy / 3); R.push(r0); T.push(0);
  }
  const n = X.length;
  const s = { cols: N, rows, kind: o.kind, L, n, hy, H: (rows - 1) * hy, half, slipY: (half - 0.5) * hy,
    x: Float64Array.from(X), y: Float64Array.from(Y), type: Uint8Array.from(T), row: Uint8Array.from(R),
    top: Uint8Array.from(Y.map((v) => (v > (half - 0.5) * hy ? 1 : 0))),
    sz: Float64Array.from({ length: n }, (_, i) => (o.interstitial && i === n - 1 ? o.interstitial : 1)), ep: new Float64Array(n).fill(1), alive: new Uint8Array(n).fill(1),
    vx: new Float64Array(n), vy: new Float64Array(n), fx: new Float64Array(n), fy: new Float64Array(n),
    x0: new Float64Array(n), y0: new Float64Array(n), nl: new Int32Array(0), disp: 0, time: 0, tau: 0, rand: rng(o.seed), opts: o };
  buildList(s); forces(s);
  run(s, 3000, { gamma: 3, T: 0, v: 0, vmax: 1 });          // relax: the extra half row settles into a localised core
  if (o.vacancy || o.impurity) {   // (the interstitial, if any, is already in and relaxed)
    const xd = o.kind === 'dislocation' ? coreX(s) : L / 2, target = o.obstacleX != null ? o.obstacleX * L : (xd + L / 4) % L;   // a quarter of the cell ahead of the core
    const pick = (row, sh = 0) => { let b = -1, bd = 1e9; for (let i = 0; i < n; i++) if (s.row[i] === row && s.alive[i] && i < n - (o.interstitial ? 1 : 0)) { const d = Math.abs(((s.x[i] - target - sh + 1.5 * L) % L) - L / 2); if (d < bd) { bd = d; b = i; } } return b; };
    if (o.impurity) { const i = pick(half); s.sz[i] = o.impuritySize; s.ep[i] = o.impurityBond; s.impurityAt = i; }                     // just above the glide plane
    if (o.vacancy) { const i = pick(half - 1, o.vacancyShift); s.vacancyHome = [s.x[i], s.y[i]]; s.alive[i] = 0; s.vacancyAt = i; s.x[i] = 1e6; s.vx[i] = s.vy[i] = 0; }   // just below it
    buildList(s); forces(s);
    run(s, 3000, { gamma: 3, T: 0, v: 0, vmax: 1 });
  }
  s.disp = 0; s.time = 0; s.vx.fill(0); s.vy.fill(0);
  return s;
}

function buildList(s) {
  const { n, x, y, L, type, alive } = s, rl = RCUT * 1.25 + 0.5, rl2 = rl * rl, list = [];
  for (let i = 0; i < n; i++) { if (!alive[i]) continue; for (let j = i + 1; j < n; j++) {
    if (!alive[j] || (type[i] !== 0 && type[i] === type[j])) continue;
    let dx = x[j] - x[i]; dx -= L * Math.round(dx / L); const dy = y[j] - y[i];
    if (dx * dx + dy * dy < rl2) list.push(i, j); } }
  s.nl = Int32Array.from(list); s.x0.set(x); s.y0.set(y);
}
function forces(s) {
  const { x, y, fx, fy, L, nl, sz, ep } = s; fx.fill(0); fy.fill(0);
  for (let k = 0; k < nl.length; k += 2) {
    const i = nl[k], j = nl[k + 1], sg = (sz[i] + sz[j]) / 2, e = Math.sqrt(ep[i] * ep[j]), rc = RCUT * sg;
    let dx = x[j] - x[i]; dx -= L * Math.round(dx / L); const dy = y[j] - y[i], r2 = dx * dx + dy * dy;
    if (r2 >= rc * rc) continue;
    const r = Math.sqrt(r2), f = pairF(r, sg, e) / r, fxx = f * dx, fyy = f * dy;
    fx[i] -= fxx; fy[i] -= fyy; fx[j] += fxx; fy[j] += fyy;
  }
}
// One Langevin velocity-Verlet step (BAOAB-like). v = speed of the top rows (a per time unit); T = temperature (epsilon).
export function step(s, { dt = 0.008, gamma = 0.3, T = 0, v = 0, vmax = 0 } = {}) {
  const { n, x, y, vx, vy, fx, fy, type, alive } = s, c1 = Math.exp(-gamma * dt), c2 = Math.sqrt(T * (1 - c1 * c1)), r = s.rand;
  for (let i = 0; i < n; i++) {
    if (!alive[i]) continue;
    if (type[i] === 0) {
      vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; x[i] += 0.5 * dt * vx[i]; y[i] += 0.5 * dt * vy[i];
      vx[i] = vx[i] * c1 + (c2 ? c2 * normal(r) : 0); vy[i] = vy[i] * c1 + (c2 ? c2 * normal(r) : 0);
      if (vmax) { const sp = Math.hypot(vx[i], vy[i]); if (sp > vmax) { vx[i] *= vmax / sp; vy[i] *= vmax / sp; } }   // keeps a badly squeezed start from blowing up
      x[i] += 0.5 * dt * vx[i]; y[i] += 0.5 * dt * vy[i];
    } else if (type[i] === 2) x[i] += v * dt;
  }
  s.disp += v * dt; s.time += dt;
  let m = 0; for (let i = 0; i < n; i++) { if (!alive[i]) continue; const dx = x[i] - s.x0[i], dy = y[i] - s.y0[i], d = dx * dx + dy * dy; if (d > m) m = d; }
  if (m > 0.0625) buildList(s);
  forces(s);
  let tau = 0;
  for (let i = 0; i < n; i++) { if (!alive[i]) continue; if (type[i] === 0) { vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; } else if (type[i] === 2) tau -= fx[i]; }
  s.tau = tau / s.L;
}
export function run(s, steps, p) { for (let k = 0; k < steps; k++) step(s, p); }

// Number of neighbours within 1.35 a (6 in the perfect crystal, 5 and 7 at a dislocation core, 5 or 4 around a vacancy).
export function coordination(s) {
  const { n, x, y, L, nl, alive } = s, c = new Uint8Array(n), r2m = (1.35 * A0) ** 2;
  for (let k = 0; k < nl.length; k += 2) { const i = nl[k], j = nl[k + 1]; let dx = x[j] - x[i]; dx -= L * Math.round(dx / L); const dy = y[j] - y[i]; if (dx * dx + dy * dy < r2m) { c[i]++; c[j]++; } }
  return c;
}
// x position of the dislocation core: circular mean of the 5-coordinated free atoms near the glide plane.
export function coreX(s) {
  const c = coordination(s); let sx = 0, sy = 0, w = 0;
  for (let i = 0; i < s.n; i++) if (s.alive[i] && s.type[i] === 0 && c[i] === 5 && Math.abs(s.y[i] - s.slipY) < 2.6 * s.hy) { const a = (2 * Math.PI * s.x[i]) / s.L; sx += Math.cos(a); sy += Math.sin(a); w++; }
  return w ? ((((Math.atan2(sy, sx) / (2 * Math.PI)) * s.L) % s.L) + s.L) % s.L : null;
}
