// raindrop: light through a spherical water drop (rainbows). Pure functions, no DOM.
// A ray with impact parameter b (distance from the axis, in drop radii) enters at the angle of incidence i = asin(b), refracts to r = asin(b / n), reflects k times inside and leaves.
// Total deviation D = k*180 + 2 i - 2 (k+1) r (degrees). The observer sees the ray at the angle bowAngle = acos(-cos D) from the antisolar point.
// k = 1 is the primary bow, k = 2 the secondary bow. Wavelengths in micrometres.
import { refract } from './halo.mjs';

const D2R = Math.PI / 180;
// Refractive index of water (Cauchy fit to 0.486 / 0.656 um: 1.3371 / 1.3311)
export const waterIndex = (wl) => 1.3238 + 0.003142 / (wl * wl);
export { WL } from './halo.mjs';
export const incidence = (b) => Math.asin(b);
export const refraction = (b, n) => Math.asin(b / n);
// Total deviation in degrees after k internal reflections
export const deviation = (b, n, k = 1) => k * 180 + 2 * Math.asin(b) / D2R - 2 * (k + 1) * Math.asin(b / n) / D2R;
// Angle from the antisolar point at which the observer sees the ray, degrees in 0..180
export const bowAngle = (b, n, k = 1) => Math.acos(-Math.cos(deviation(b, n, k) * D2R)) / D2R;
// Descartes: the deviation is stationary at cos^2 i = (n^2 - 1) / (k^2 + 2k)
export const minDeviationB = (n, k = 1) => Math.sin(Math.acos(Math.sqrt((n * n - 1) / (k * k + 2 * k))));
export const rainbowAngle = (n, k = 1) => bowAngle(minDeviationB(n, k), n, k);
// Unpolarised Fresnel reflectance at incidence i (radians) from air into water; the same value holds for the internal reflection at the matching angle r (reciprocity).
export function fresnel(i, n) {
  const r = Math.asin(Math.sin(i) / n), ci = Math.cos(i), cr = Math.cos(r), rs = (ci - n * cr) / (ci + n * cr), rp = (n * ci - cr) / (n * ci + cr);
  return (rs * rs + rp * rp) / 2;
}
// Relative brightness of a ray: two transmissions and k reflections
export const weight = (b, n, k = 1) => { const R = fresnel(Math.asin(b), n); return (1 - R) * (1 - R) * Math.pow(R, k); };
// Geometric ray trace in the plane through the drop centre (unit circle, y up, ray coming from the left along +x at height b).
// Returns { pts: [entry, reflection points..., exit], dOut: unit exit direction, null if the ray is totally reflected at the exit (cannot happen in a sphere), dev }.
export function trace(b, n, k = 1) {
  const c0 = Math.sqrt(1 - b * b), P0 = [-c0, b];
  let d = refract([1, 0, 0], [-c0, b, 0], 1, n); d = [d[0], d[1]];
  const pts = [P0]; let P = P0;
  const next = () => { const t = -2 * (P[0] * d[0] + P[1] * d[1]); return [P[0] + t * d[0], P[1] + t * d[1]]; };
  for (let j = 0; j < k; j++) {
    P = next(); pts.push(P);
    const dn = d[0] * P[0] + d[1] * P[1]; d = [d[0] - 2 * dn * P[0], d[1] - 2 * dn * P[1]];
  }
  P = next(); pts.push(P);
  const o = refract([d[0], d[1], 0], [-P[0], -P[1], 0], n, 1);
  return { pts, dOut: o ? [o[0], o[1]] : null };
}

// ---- Airy theory of the bow (wave optics near the minimum deviation) ----
// Near the stationary impact parameter b0 the ray angle is theta(b) = theta0 + theta2 (b - b0)^2 / 2. Integrating the phase over the drop cross-section gives the amplitude
// Ai(t), with t = -sign(theta2) (theta - theta0) (k a)^(2/3) (2 / |theta2|)^(1/3), k = 2 pi / wavelength and a the drop radius. The intensity is Ai(t)^2 (times a factor 1 / alpha^2 with
// alpha = (k a |theta2| / 2)^(1/3), which only matters when wavelengths are compared). Valid for drops much larger than the wavelength (a > ~ 0.03 mm).
// Airy function Ai(x): power series for |x| < 7, asymptotic series beyond.
export function airyAi(x) {
  if (Math.abs(x) < 7) {
    const c1 = 0.355028053887817, c2 = 0.258819403792807; let f = 1, g = x, tf = 1, tg = x;
    for (let k = 1; k < 80; k++) { tf *= x * x * x / ((3 * k - 1) * (3 * k)); tg *= x * x * x / ((3 * k) * (3 * k + 1)); f += tf; g += tg; if (Math.abs(tf) + Math.abs(tg) < 1e-18) break; }
    return c1 * f - c2 * g;
  }
  const ax = Math.abs(x), z = (2 / 3) * Math.pow(ax, 1.5), q = Math.pow(ax, -0.25) / Math.sqrt(Math.PI);
  if (x > 0) return q / 2 * Math.exp(-z) * (1 - 5 / (72 * z));
  return q * (Math.sin(z + Math.PI / 4) - 5 / (72 * z) * Math.cos(z + Math.PI / 4));
}
// Geometric edge of the bow and the curvature of the ray angle there (radians per drop radius squared), by a central difference.
export function bowEdge(n, k = 1) {
  const b0 = minDeviationB(n, k), e = 1e-4, f = (b) => bowAngle(b, n, k) * D2R;
  return { theta0: bowAngle(b0, n, k), theta2: (f(b0 + e) - 2 * f(b0) + f(b0 - e)) / (e * e), b0 };
}
// Airy argument and relative intensity at the angle theta (degrees); a and wl in the same unit (e.g. millimetres)
export function airyT(theta, n, k, a, wl) {
  const { theta0, theta2 } = bowEdge(n, k), kk = 2 * Math.PI / wl, sg = Math.sign(theta2);
  return -sg * (theta - theta0) * D2R * Math.pow(kk * a, 2 / 3) * Math.pow(2 / Math.abs(theta2), 1 / 3);
}
export function airyIntensity(theta, n, k, a, wl) {
  const { theta2 } = bowEdge(n, k), alpha = Math.pow(2 * Math.PI / wl * a * Math.abs(theta2) / 2, 1 / 3), A = airyAi(airyT(theta, n, k, a, wl));
  return A * A / (alpha * alpha);
}
// Geometric-optics intensity near the edge for comparison: proportional to 1 / sqrt(distance inside the edge), infinite at the edge, zero outside.
export function geometricIntensity(theta, n, k, a, wl) {
  const t = airyT(theta, n, k, a, wl); return t < 0 ? 1 / Math.sqrt(-t) : 0;
}

// ---- Polarisation of the bow ----
// Brewster angle (degrees) for light going from air into a medium of index n; for the internal reflection in the drop the matching angle is atan(1 / n), 36.9 degrees for water.
export const brewster = (n) => Math.atan(n) / D2R;
// Fresnel reflectance for light polarised perpendicular (s) and parallel (p) to the plane of incidence, air to water, incidence i (radians). The internal reflection at the matching angle r has the same values (reciprocity).
export function fresnelSP(i, n) {
  const r = Math.asin(Math.sin(i) / n), ci = Math.cos(i), cr = Math.cos(r), rs = (ci - n * cr) / (ci + n * cr), rp = (n * ci - cr) / (n * ci + cr);
  return { rs: rs * rs, rp: rp * rp };
}
// Brightness of a ray with impact parameter b after k internal reflections, for the two polarisations (two transmissions and k reflections each), and the degree of polarisation (s - p) / (s + p).
export function polarisedWeight(b, n, k = 1) {
  const { rs, rp } = fresnelSP(Math.asin(b), n), s = (1 - rs) * (1 - rs) * Math.pow(rs, k), p = (1 - rp) * (1 - rp) * Math.pow(rp, k);
  return { s, p, degree: (s - p) / (s + p), rs, rp };
}
