// optics/coherence: coherent fields from traced rays, for interference and wavefront questions.
// Works in any dimension. Needs paths from raytrace.mjs (which accumulate optical path length and phase shifts).
//
// Model: each ray segment is a narrow Gaussian beamlet of amplitude sqrt(I) exp(-rho^2 / width^2) (rho = distance from
// the ray), carrying the phase  k (opl + n u) + phi  along the ray. The field at a point is the sum of the beamlets
// that pass it, one per path (its nearest segment). Where beamlets of several arms overlap they interfere; for a
// dense ray bundle the sum is a smooth wave. Choose width at least the ray spacing (1.5 x is a good start).
// Geometric optics plus phase: no diffraction beyond what the bundle carries.

const TAU = 2 * Math.PI;
const dotv = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

// Complex field at a point: { re, im, I }.
export function fieldAt(paths, point, { wl, width }) {
  const k = TAU / wl;
  let re = 0, im = 0;
  for (const p of paths) {
    let best = null;
    for (let i = 0; i + 1 < p.pts.length; i++) {
      const a = p.pts[i], b = p.pts[i + 1], e = b.map((v, j) => v - a[j]), len = Math.sqrt(dotv(e, e)); if (len === 0) continue;
      const u = dotv(point.map((v, j) => v - a[j]), e) / len;
      if (u < 0 || u > len) continue;
      const rho2 = point.reduce((s, v, j) => s + (v - a[j] - (u * e[j]) / len) ** 2, 0);
      if (!best || rho2 < best.rho2) best = { i, u, rho2 };
    }
    if (!best) continue;
    const amp = Math.sqrt(p.Is[best.i]) * Math.exp(-best.rho2 / (width * width)), ph = k * (p.opl[best.i] + p.ns[best.i] * best.u) + p.phis[best.i];
    re += amp * Math.cos(ph); im += amp * Math.sin(ph);
  }
  return { re, im, I: re * re + im * im };
}

// Intensity at n + 1 points on the line from p0 to p1: { s: [0..1], pts, I }.
export function intensityLine(paths, p0, p1, n, opts) {
  const pts = [], I = [], s = [];
  for (let i = 0; i <= n; i++) { const u = i / n, q = p0.map((v, j) => v + (p1[j] - v) * u); pts.push(q); s.push(u); I.push(fieldAt(paths, q, opts).I); }
  return { s, pts, I };
}

// Intensity on a 2D grid: rows y from y0 to y1, columns x from x0 to x1 (nx + 1 by ny + 1 values), for 2D traces.
export function intensityMap(paths, { x0, x1, y0, y1, nx, ny, wl, width }) {
  const rows = [];
  for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(fieldAt(paths, [x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny], { wl, width }).I); rows.push(row); }
  return rows;
}

// Optical path length of each path up to the plane x[axis] = value (first crossing), NaN if it never crosses.
export function oplAtPlane(paths, axis, value) {
  return paths.map((p) => {
    for (let i = 0; i + 1 < p.pts.length; i++) {
      const a = p.pts[i][axis], b = p.pts[i + 1][axis];
      if ((a - value) * (b - value) <= 0 && a !== b) { const u = (value - a) / (b - a), len = Math.sqrt(dotv(p.pts[i + 1].map((v, j) => v - p.pts[i][j]), p.pts[i + 1].map((v, j) => v - p.pts[i][j]))); return p.opl[i] + p.ns[i] * u * len; }
    }
    return NaN;
  });
}

// Optical path length of each path to a point F, taken at the point of the last segment nearest to F (the remaining
// distance is second order in the miss distance). For a perfect focus all values are equal (Fermat's principle).
export function oplToPoint(paths, F) {
  return paths.map((p) => {
    const i = p.pts.length - 2, a = p.pts[i], b = p.pts[i + 1], e = b.map((v, j) => v - a[j]), len = Math.sqrt(dotv(e, e));
    return p.opl[i] + p.ns[i] * (dotv(F.map((v, j) => v - a[j]), e) / len);
  });
}

// Wavefront error in waves: (opl - mean) / wl.
export function wavefrontError(opls, wl) {
  const v = opls.filter(Number.isFinite), m = v.reduce((a, b) => a + b, 0) / v.length;
  return opls.map((x) => (x - m) / wl);
}

// Fringe spacing from maxima of an intensity line: mean distance between successive local maxima (in the units of s).
export function fringeSpacing(line, length = 1) {
  const idx = []; for (let i = 1; i < line.I.length - 1; i++) if (line.I[i] > line.I[i - 1] && line.I[i] >= line.I[i + 1] && line.I[i] > 0.5 * Math.max(...line.I)) idx.push(i);
  if (idx.length < 2) return NaN;
  return ((idx.at(-1) - idx[0]) / (idx.length - 1)) * (length / (line.I.length - 1));
}
