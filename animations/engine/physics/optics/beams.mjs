// optics/beams: turn a transverse field into a ray bundle, using its angular spectrum.
// Ask for HG00, HG01, HG21, LG01 ... or any complex field u(y, z); get rays whose positions follow |u|^2 and whose
// directions follow the angular spectrum |U(fy, fz)|^2 (U = Fourier transform of u). Deterministic: a Halton
// sequence picks the rays through inverse-CDF sampling, so equal weights, no randomness, same output every run.
//
// What the rays reproduce: the intensity profile at the plane of the field and the far-field/angular profile, hence all
// second moments, the divergence and the beam quality M^2 as the beam propagates. What they do not: interference
// fringes and phase (a geometric ray bundle has no phase). Positions and directions are sampled independently, which is
// exact at a waist (flat phase); for a curved wavefront give its radius R and the rays are tilted by y / R.
//
// Coordinates: the beam travels along +x; the field lives in the (y, z) plane (2D diagrams use y only).
// Units: any, with wl and w0 in the same unit. Fields are 1/e^2 radius w0 for the Gaussian factor exp(-r^2 / w0^2).

import { fft } from '../fourier.mjs';

// ---- fields --------------------------------------------------------------------------------------

// Physicists' Hermite polynomial H_m(x).
export function hermite(m, x) {
  let a = 1, b = 2 * x;
  if (m === 0) return a;
  for (let k = 1; k < m; k++) { const c = 2 * x * b - 2 * k * a; a = b; b = c; }
  return b;
}
// Generalised Laguerre L_p^a(x).
export function laguerre(p, a, x) {
  let l0 = 1, l1 = 1 + a - x;
  if (p === 0) return l0;
  for (let k = 1; k < p; k++) { const l2 = ((2 * k + 1 + a - x) * l1 - (k + a) * l0) / (k + 1); l0 = l1; l1 = l2; }
  return l1;
}

// Hermite-Gaussian profile of order m in one transverse coordinate (real): H_m(sqrt(2) u / w0) exp(-u^2 / w0^2).
export const hg1 = (m, w0) => (u) => [hermite(m, (Math.SQRT2 * u) / w0) * Math.exp((-u * u) / (w0 * w0)), 0];
// Two-dimensional HG_mn(y, z) = HG_m(y) HG_n(z) (as [re, im]).
export const hg = (m, n, w0) => { const a = hg1(m, w0), b = hg1(n, w0); return (y, z) => [a(y)[0] * b(z)[0], 0]; };
// Laguerre-Gaussian LG_pl(r, phi) at the waist, with the azimuthal phase exp(i l phi) (vortex for l != 0).
export function lg(p, l, w0) {
  const al = Math.abs(l);
  return (y, z) => {
    const r2 = y * y + z * z, a = ((Math.SQRT2 * Math.sqrt(r2)) / w0) ** al * laguerre(p, al, (2 * r2) / (w0 * w0)) * Math.exp(-r2 / (w0 * w0)), phi = Math.atan2(z, y);
    return [a * Math.cos(l * phi), a * Math.sin(l * phi)];
  };
}

// Theory for HG_m (one axis): rms intensity radius, rms angle (rad), and beam quality M^2 = 2m + 1.
export const hgTheory = (m, w0, wl) => ({ sigma: (Math.sqrt(2 * m + 1) * w0) / 2, sigmaTheta: (Math.sqrt(2 * m + 1) * wl) / (2 * Math.PI * w0), M2: 2 * m + 1 });

// ---- angular spectrum ----------------------------------------------------------------------------

// Intensity on a grid and the angular spectrum intensity. 1D: field(u) -> [re, im].
// Returns { u, I, f, S }: positions, |field|^2, spatial frequencies (cycles per unit), |spectrum|^2 (both ascending).
export function spectrum1d(field, { N = 256, half }) {
  const dx = (2 * half) / N, u = [], re = [], im = [];
  for (let i = 0; i < N; i++) { u.push((i - N / 2) * dx); const v = field(u[i]); re.push(v[0]); im.push(v[1]); }
  const X = fft(re, im), f = [], S = [];
  for (let k = -N / 2; k < N / 2; k++) { const j = (k + N) % N; f.push(k / (N * dx)); S.push(X.re[j] ** 2 + X.im[j] ** 2); }
  return { u, I: re.map((v, i) => v * v + im[i] * im[i]), f, S };
}

// 2D: field(y, z) -> [re, im]. Returns { u, I[z][y], f, S[fz][fy] } (grids indexed row = second coordinate).
export function spectrum2d(field, { N = 128, half }) {
  const dx = (2 * half) / N, u = Array.from({ length: N }, (_, i) => (i - N / 2) * dx);
  const re = [], im = [];
  for (let j = 0; j < N; j++) { re.push(new Array(N)); im.push(new Array(N)); for (let i = 0; i < N; i++) { const v = field(u[i], u[j]); re[j][i] = v[0]; im[j][i] = v[1]; } }
  for (let j = 0; j < N; j++) { const r = fft(re[j], im[j]); re[j] = r.re; im[j] = r.im; }          // rows
  const SR = Array.from({ length: N }, () => new Array(N)), SI = Array.from({ length: N }, () => new Array(N));
  for (let i = 0; i < N; i++) { const r = fft(re.map((row) => row[i]), im.map((row) => row[i])); for (let j = 0; j < N; j++) { SR[j][i] = r.re[j]; SI[j][i] = r.im[j]; } }
  const f = Array.from({ length: N }, (_, k) => (k - N / 2) / (N * dx)), S = [];
  for (let l = 0; l < N; l++) { const row = []; for (let k = 0; k < N; k++) { const a = (k - N / 2 + N) % N, b = (l - N / 2 + N) % N; row.push(SR[b][a] ** 2 + SI[b][a] ** 2); } S.push(row); }
  const I = re.length ? Array.from({ length: N }, (_, j) => u.map((_, i) => { const v = field(u[i], u[j]); return v[0] ** 2 + v[1] ** 2; })) : [];
  return { u, I, f, S };
}

// ---- deterministic sampling ----------------------------------------------------------------------

export function halton(i, base) { let f = 1, r = 0; while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); } return r; }

// Inverse CDF over cells with weights w at centres c (spacing d): u in (0, 1) -> coordinate, linear within the cell.
function invCdf(w, c, d, u) {
  let total = 0; for (const v of w) total += v;
  let target = u * total, acc = 0;
  for (let i = 0; i < w.length; i++) {
    if (acc + w[i] >= target || i === w.length - 1) { const frac = w[i] > 0 ? Math.min(1, Math.max(0, (target - acc) / w[i])) : 0.5; return c[i] + (frac - 0.5) * d; }
    acc += w[i];
  }
  return c[c.length - 1];
}
// Sample a 2D grid pdf[row][col] (rows at yc, columns at xc): marginal over rows, then conditional over columns.
function sample2d(pdf, xc, yc, dx, dy, u, v) {
  const rows = pdf.map((r) => r.reduce((a, b) => a + b, 0)), y = invCdf(rows, yc, dy, u);
  let ri = 0, best = Infinity; yc.forEach((c, i) => { if (Math.abs(c - y) < best) { best = Math.abs(c - y); ri = i; } });
  return [invCdf(pdf[ri], xc, dx, v), y];
}

// ---- ray bundles ---------------------------------------------------------------------------------

// 2D bundle (beam in the x-y plane) from a one-dimensional field u(y). Rays: { o: [x0, y], d: [cos, sin], I: 1 }.
// wl = wavelength in the medium of index nIndex (directions use wl / nIndex... pass wl already as the wavelength in vacuum).
export function fieldRays2d(field, { wl, nRays = 60, N = 256, half, x0 = 0, R = Infinity, nIndex = 1 }) {
  const s = spectrum1d(field, { N, half }), dy = s.u[1] - s.u[0], df = s.f[1] - s.f[0], rays = [];
  for (let i = 1; i <= nRays; i++) {
    const y = invCdf(s.I, s.u, dy, halton(i, 2)), f = invCdf(s.S, s.f, df, halton(i, 3)), th = (wl * f) / nIndex + (isFinite(R) ? y / R : 0);
    rays.push({ o: [x0, y], d: [Math.cos(Math.atan(th)), Math.sin(Math.atan(th))], I: 1 });
  }
  return rays;
}

// 3D bundle from a field u(y, z). Rays travel mostly along +x from the plane x = x0.
export function fieldRays3d(field, { wl, nRays = 400, N = 128, half, x0 = 0, R = Infinity, nIndex = 1 }) {
  const s = spectrum2d(field, { N, half }), d = s.u[1] - s.u[0], df = s.f[1] - s.f[0], rays = [];
  for (let i = 1; i <= nRays; i++) {
    const [y, z] = sample2d(s.I, s.u, s.u, d, d, halton(i, 5), halton(i, 2)), [fy, fz] = sample2d(s.S, s.f, s.f, df, df, halton(i, 3), halton(i, 7));
    const ty = (wl * fy) / nIndex + (isFinite(R) ? y / R : 0), tz = (wl * fz) / nIndex + (isFinite(R) ? z / R : 0), tx = Math.sqrt(Math.max(0, 1 - ty * ty - tz * tz));
    rays.push({ o: [x0, y, z], d: [tx, ty, tz], I: 1 });
  }
  return rays;
}

// Rays moved along their direction to the plane x = x (for statistics and drawing).
export const atPlane = (rays, x) => rays.map((r) => { const t = (x - r.o[0]) / r.d[0]; return { ...r, o: r.o.map((v, i) => v + t * r.d[i]).map((v, i) => (i === 0 ? x : v)) }; });

// Moments of a bundle: rms of a coordinate index (about its mean) and of a direction slope d[i] / d[0].
export function rms(rays, i) {
  const v = rays.map((r) => r.o[i]), m = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
}
export function rmsSlope(rays, i) {
  const v = rays.map((r) => r.d[i] / r.d[0]), m = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
}
// Beam quality along coordinate i from the bundle: M^2 = 4 pi sigma sigma_theta / wl (about the mean, at a waist).
export const beamQuality = (rays, i, wl) => (4 * Math.PI * rms(rays, i) * rmsSlope(rays, i)) / wl;
