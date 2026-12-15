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
