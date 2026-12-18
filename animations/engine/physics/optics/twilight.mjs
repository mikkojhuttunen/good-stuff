// The whole twilight sky: a table of the sky's linear RGB radiance on a grid of azimuth (from the sun) and elevation for sun elevations +6 .. -9 degrees in steps of 1,
// from the single-scattering model of skycolour.mjs (air, haze, ozone) plus a faint floor of multiply scattered light (5 % of the zenith light, as in earth-shadow); and the geometry
// of twilight: its phases and how long it lasts at a latitude. Pure functions; the table is built once (about 15 s) and cached.
import { skySpectrum3, linearRGB } from './skycolour.mjs';
export const HMAX = 6, HMIN = -9, AZ = Array.from({ length: 37 }, (_, i) => i * 5), EL = [0, 1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 25, 30, 36, 42, 50, 60, 70, 80, 90], FLOOR = 0.05;
const D2R = Math.PI / 180, cache = new Map();
export const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
// table[h index][az index][el index] = [r, g, b] (linear, in the units of skycolour.mjs)
export function table(aerosol = 0.04) {
  if (cache.has(aerosol)) return cache.get(aerosol);
  const T = [];
  for (let h = HMAX; h >= HMIN; h--) {
    const zen = linearRGB(skySpectrum3(90, 0, h, { aerosol })), layer = AZ.map((phi) => EL.map((e) => { const c = linearRGB(skySpectrum3(e, phi, h, { aerosol })); return c.map((v, i) => v + FLOOR * zen[i]); }));
    T.push(layer);
  }
  cache.set(aerosol, T); return T;
}
const find = (xs, x) => { let i = 0; while (i + 2 < xs.length && xs[i + 1] <= x) i++; return [i, Math.min(1, Math.max(0, (x - xs[i]) / (xs[i + 1] - xs[i])))]; };
// radiance (linear rgb) at azimuth phi (0..180 from the sun; larger values are mirrored), elevation e (0..90), sun elevation h (HMIN..HMAX): bilinear in the angles, logarithmic between the sun elevations
export function skyAt(h, phi, e, aerosol = 0.04) {
  const T = table(aerosol), hh = Math.min(HMAX, Math.max(HMIN, h)), k = HMAX - hh, k0 = Math.min(Math.floor(k), HMAX - HMIN - 1), fk = k - k0;
  let p = Math.abs(((phi % 360) + 360) % 360); if (p > 180) p = 360 - p;
  const [ia, fa] = find(AZ, p), [ie, fe] = find(EL, Math.min(90, Math.max(0, e))), out = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const at = (kk) => { const L = T[kk]; return (1 - fa) * ((1 - fe) * L[ia][ie][c] + fe * L[ia][ie + 1][c]) + fa * ((1 - fe) * L[ia + 1][ie][c] + fe * L[ia + 1][ie + 1][c]); };
    // between sun elevations the radiance changes exponentially: interpolate its logarithm
    const u = Math.max(at(k0), 1e-30), v = Math.max(at(k0 + 1), 1e-30); out[c] = Math.exp((1 - fk) * Math.log(u) + fk * Math.log(v));
  }
  return out;
}
// geometric mean luminance of the dome for a sun elevation (the level the eye adapts to)
export function meanLum(h, aerosol = 0.04) { let s = 0, n = 0; for (let phi = 0; phi <= 180; phi += 15) for (const e of [3, 10, 25, 45, 70, 90]) { s += Math.log(Math.max(1e-12, lum(skyAt(h, phi, e, aerosol)))); n++; } return Math.exp(s / n); }
// phases of twilight by the sun's elevation
export const phaseOf = (h) => (h > 0 ? 'day' : h > -6 ? 'civil' : h > -12 ? 'nautical' : h > -18 ? 'astronomical' : 'night');
// the sun's elevation (degrees) at the lowest point of its daily path (midnight) for latitude lat and declination dec: lat + dec - 90 (for lat above 90 - |dec|... any latitude; negative = below the horizon)
export const midnightElevation = (lat, dec = 23.44) => lat + dec - 90;
// hour angle (degrees) at which the sun reaches elevation h at latitude lat, declination dec; null if it never does (sun always above or below that elevation)
export function hourAngle(lat, dec, h) { const c = (Math.sin(h * D2R) - Math.sin(lat * D2R) * Math.sin(dec * D2R)) / (Math.cos(lat * D2R) * Math.cos(dec * D2R)); return Math.abs(c) > 1 ? null : Math.acos(c) / D2R; }
// time in minutes for the sun to sink from elevation h1 to h2 (h2 < h1) on a day with declination dec at latitude lat; null if it does not reach both
export function sinkMinutes(lat, dec, h1, h2) { const a = hourAngle(lat, dec, h1), b = hourAngle(lat, dec, h2); return a === null || b === null ? null : ((b - a) / 15) * 60; }
export const SUNSET = -0.833;   // the sun's centre when its upper limb touches the horizon (radius 16 arcmin + refraction 34 arcmin)
