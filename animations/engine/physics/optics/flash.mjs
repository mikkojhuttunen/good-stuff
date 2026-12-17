// The green flash with a temperature inversion: the Sun's disc as seen through the ray map of mirage.mjs, one map per wavelength.
// The map gives the true altitude of a source at infinity for every apparent altitude `a` (an observer at h0 = 10 m); a row of the picture at apparent altitude a is lit
// across the Sun's chord at the true altitude t(a): half-width sqrt(rad^2 - (t - hc)^2). Air refracts short wavelengths more (refractivity from the Edlen formula, scaled to the
// mirage profile), so each wavelength has its own map; where a map folds, one apparent altitude covers a large range of true altitudes and the image is stretched.
import { altitudeMap } from './mirage.mjs';
import { refractivity } from './refraction.mjs';
export const WL = [440, 500, 540, 580, 620, 680];   // blue, blue-green, green, yellow-orange, orange, red; indices 1 and 2 are the flash colours, 3 to 5 the red group
export const RAD = 0.2665;   // angular radius of the Sun, degrees
export const A0 = -0.15, A1 = 0.55, NA = 201, H0 = 10;
export const scaleOf = (nm) => refractivity(nm) / refractivity(550);
export const mapAt = (dT, nm, h0 = H0) => altitudeMap(dT, 'inversion', h0, A0, A1, NA, scaleOf(nm));
// true altitude (degrees) for the apparent altitude a: linear between neighbouring rows, null where the rows have a gap (rays that hit the sea or stay in the duct)
export function trueAt(rows, a) {
  if (!rows.length || a < rows[0][0] || a > rows[rows.length - 1][0]) return null;
  let lo = 0, hi = rows.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m][0] <= a) lo = m; else hi = m; }
  const [x, p] = rows[lo], [y, q] = rows[hi]; if (y - x > 1.6 * (A1 - A0) / (NA - 1)) return null; return p + ((a - x) / (y - x)) * (q - p);
}
// half-width (degrees) of the Sun's image at apparent altitude a for one map; 0 if no light arrives from the disc
export function halfWidth(rows, a, hc, rad = RAD) { const t = trueAt(rows, a); if (t === null) return 0; const d = Math.abs(t - hc); return d < rad ? Math.sqrt(rad * rad - d * d) : 0; }
// half-widths at all wavelengths
export const widthsAt = (dT, a, hc, maps = WL.map((nm) => mapAt(dT, nm))) => maps.map((m) => halfWidth(m, a, hc));
// the lowest apparent altitude from which light reaches the observer: the apparent horizon (the first row of the map), degrees
export const horizonOf = (dT, nm = 560) => { const m = mapAt(dT, nm); return m.length ? m[0][0] : null; };
// true altitudes of all six maps on a grid of apparent altitudes (step st degrees): { a0, st, T: [[t or null]] }
const gcache = new Map();
export function grid(dT, st = 0.001) {
  const key = dT + '|' + st; if (gcache.has(key)) return gcache.get(key);
  const maps = WL.map((nm) => mapAt(dT, nm)), n = Math.round((A1 - A0) / st) + 1, T = maps.map((m) => Array.from({ length: n }, (_, i) => trueAt(m, A0 + i * st)));
  const g = { a0: A0, st, n, T }; gcache.set(key, g); return g;
}
const hw = (t, hc) => { if (t === null) return 0; const d = Math.abs(t - hc); return d < RAD ? Math.sqrt(RAD * RAD - d * d) : 0; };
// the flash proper: the Sun's centre altitude hc (degrees) is swept down in steps of dh; the flash lasts while some green or blue-green light (500 or 540 nm) arrives and no light at 580, 620 or 680 nm does.
// height: the tallest extent (arcmin of apparent altitude) of lit rows during that time; seconds: the time it lasts, the Sun's vertical rate being 15 cos(lat) arcmin per minute
export function flashSize(dT, lat = 45, dh = 0.001) {
  const g = grid(dT); let height = 0, n = 0;
  for (let hc = 0.6; hc >= -2.2; hc -= dh) {
    let ext = 0, red = false;
    for (let i = 0; i < g.n; i++) { if (hw(g.T[3][i], hc) > 0 || hw(g.T[4][i], hc) > 0 || hw(g.T[5][i], hc) > 0) { red = true; break; } if (hw(g.T[1][i], hc) > 0 || hw(g.T[2][i], hc) > 0) ext += g.st * 60; }
    if (!red && ext > 0) { n++; if (ext > height) height = ext; }
  }
  return { height, seconds: (n * dh * 60) / ((15 * Math.cos((lat * Math.PI) / 180)) / 60) };
}
// flashSize(d, 45) for the inversion strengths d shown in the scene, computed once with the code above (about 3 s each) so frames do not repeat it; the test recomputes two of them
export const SIZE_45 = [[0, 0.18, 1.02], [2, 0.18, 1.02], [4, 0.24, 1.36], [6, 0.3, 1.7], [8, 0.42, 1.7], [9, 0.6, 2.04], [10, 1.02, 2.38], [11, 2.4, 2.38], [12, 3.66, 4.07]];
