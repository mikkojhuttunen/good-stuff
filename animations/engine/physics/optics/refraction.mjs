// refraction: astronomical refraction in a spherical atmosphere, with the dispersion of air, for the setting sun and the green flash. Pure functions, no DOM, cached tables.
// Air: refractivity n - 1 from the Edlen dispersion formula for standard air (15 C, 1013 hPa; 2.78e-4 at 550 nm), falling with height as exp(-z / 8.4 km). A ray from the observer at apparent altitude a keeps the invariant
// n(r) r sin(psi) = k (psi the angle from the vertical); the bending is the integral of d theta = k dr / (r sqrt(n^2 r^2 - k^2)) plus the straight part above the atmosphere. Refraction R = true zenith distance - apparent zenith distance.
const D2R = Math.PI / 180, RE = 6371, HN = 8.4, TOPR = 120;
export const refractivity = (nm) => { const s2 = (1000 / nm) ** 2; return (8342.54 + 2406147 / (130 - s2) + 15998 / (38.9 - s2)) * 1e-8; };
// refraction in degrees for the apparent altitude a (degrees, >= 0) at wavelength nm
export function refractionDeg(a, nm) {
  const dn = refractivity(nm), n0 = 1 + dn, k = n0 * RE * Math.cos(a * D2R), N = 3000, U = Math.sqrt(TOPR); let sum = 0;
  for (let i = 0; i < N; i++) { const u = U * (i + 0.5) / N, r = RE + u * u, n = 1 + dn * Math.exp(-(u * u) / HN), q = n * r, d2 = (q - k) * (q + k); if (d2 <= 0) continue; sum += k * 2 * u / (r * Math.sqrt(d2)) * (U / N); }
  const rt = RE + TOPR, nt = 1 + dn * Math.exp(-TOPR / HN), psiT = Math.asin(Math.min(1, k / (nt * rt)));
  return (sum + psiT) / D2R - (90 - a);
}
// table of true against apparent altitude for one wavelength (arrays in degrees)
const GRID = []; for (let a = 0; a <= 2; a += 0.05) GRID.push(a); for (let a = 2.25; a <= 6; a += 0.25) GRID.push(a); for (const a of [7, 8, 10, 12, 15, 20, 30, 45, 60, 90]) GRID.push(a);
const cache = new Map();
export function table(nm) {
  const key = Math.round(nm); if (cache.has(key)) return cache.get(key);
  const A = GRID.slice(), Tr = A.map((a) => a - refractionDeg(a, key)), t = { A, Tr }; cache.set(key, t); return t;
}
const lerpIn = (xs, ys, x) => { let lo = 0, hi = xs.length - 1; if (x <= xs[0]) return ys[0]; if (x >= xs[hi]) return ys[hi]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; } return ys[lo] + (ys[hi] - ys[lo]) * (x - xs[lo]) / (xs[hi] - xs[lo]); };
// refraction (degrees) interpolated: for a < 0 the table is extended linearly with its slope at the horizon
export function refraction(a, nm) { const { A, Tr } = table(nm); return a >= 0 ? a - lerpIn(A, Tr, a) : (A[1] - Tr[1] - (A[0] - Tr[0])) / (A[1] - A[0]) * a + (A[0] - Tr[0]); }
export const trueAlt = (a, nm) => a - refraction(a, nm);
// apparent altitude (degrees) of a source with true altitude t (degrees); below the apparent horizon the line is extended linearly
export function apparentAlt(t, nm) {
  const { A, Tr } = table(nm), t0 = Tr[0], slope = (Tr[1] - Tr[0]) / (A[1] - A[0]);
  if (t <= t0) return (t - t0) / slope; const a = lerpIn(Tr, A, t); return a;
}
// the limb of the sun (angular radius rad arcmin) with its centre at true altitude hc (degrees): polygon of apparent positions [x, altitude], both in arcminutes, for the wavelength nm
export function limb(hc, nm, rad = 16, n = 360) {
  const pts = []; for (let i = 0; i < n; i++) { const f = 2 * Math.PI * i / n, x = rad * Math.cos(f), t = hc + rad * Math.sin(f) / 60; pts.push([x, apparentAlt(t, nm) * 60]); } return pts;
}
// horizontal extent [xl, xr] of the polygon at altitude y (arcmin), or null
export function span(poly, y) {
  let lo = Infinity, hi = -Infinity; const n = poly.length;
  for (let i = 0; i < n; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) { const x = x1 + (x2 - x1) * (y - y1) / (y2 - y1); if (x < lo) lo = x; if (x > hi) hi = x; } }
  return lo <= hi ? [lo, hi] : null;
}
// area of the polygon above the altitude y0 (arcmin^2): the polygon is clipped by the half plane y >= y0 and the shoelace formula is applied
export function areaAbove(poly, y0) {
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n], pin = p[1] >= y0, qin = q[1] >= y0; if (pin) out.push(p); if (pin !== qin) { const f = (y0 - p[1]) / (q[1] - p[1]); out.push([p[0] + f * (q[0] - p[0]), y0]); } }
  let A = 0; for (let i = 0; i < out.length; i++) { const p = out[i], q = out[(i + 1) % out.length]; A += p[0] * q[1] - q[0] * p[1]; } return Math.abs(A) / 2;
}
