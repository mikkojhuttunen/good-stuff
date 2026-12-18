// Noctilucent clouds: ice clouds at the summer mesopause (about 83 km) lit by a sun that is 6 to 16 degrees below the horizon for the observer. Pure functions.
//   geometry   a layer point at great-circle angle theta from the observer (towards the sun's azimuth) and height h is lit when the sun's ray to it clears the Earth; its elevation above the horizon
//              is atan(((R+h) cos(theta) - R) / ((R+h) sin(theta))). Sun depression at the point: delta - theta cos(phi) (phi: azimuth from the sun), a flat-sky approximation for the lit test
//              in the `sky` clip, the exact ray test in `lit`.
//   colour     sunlight reaches the cloud through the long tangent path of the lower atmosphere (skycolour.mjs columns: air, haze, ozone) and is scattered by ice particles of radius about 50 nm (the scattered
//              intensity goes about as lambda^-3), so the cloud is silvery blue.
//   season     the mesopause is the coldest place on Earth in summer (about 130 K); water ice forms when the temperature falls below the frost point of the few ppmv of water vapour (Murphy and Koop 2005).
import { columns, tauOf, SUN0, LAMBDAS, linearRGB, DEFAULTS as SKYDEF } from './skycolour.mjs';
export const R = 6371, H = 83, D2R = Math.PI / 180;
// the sun's depression (degrees) at which the layer at height h is lit right above the observer (the layer's horizon distance angle): acos(R / (R + h))
export const critical = (h = H) => Math.acos(R / (R + h)) / D2R;
// elevation (degrees) above the observer's horizon of the layer point at angle theta (degrees) and height h
export const elevationOf = (theta, h = H) => Math.atan2((R + h) * Math.cos(theta * D2R) - R, (R + h) * Math.sin(theta * D2R)) / D2R;
// the angle theta (degrees) at which the layer point is seen at elevation e (degrees): inverse of elevationOf (decreasing), by bisection
export function thetaOf(e, h = H) { let lo = 0, hi = critical(h); for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (elevationOf(m, h) > e) lo = m; else hi = m; } return (lo + hi) / 2; }
// exact test in the vertical plane through the sun: is the layer point at angle theta (towards the sun) lit for the sun's depression delta (degrees at the observer)? The sun's ray is blocked by the Earth (radius R)
export function lit(theta, delta, h = H, shadow = 0) {
  const t = theta * D2R, w = [(R + h) * Math.sin(t), (R + h) * Math.cos(t) - R - 0], u = [Math.cos(delta * D2R), -Math.sin(delta * D2R)], c = [0, -R];
  const p = [w[0] - c[0], w[1] - c[1]], s = p[0] * u[0] + p[1] * u[1]; return s > 0 || p[0] * p[0] + p[1] * p[1] - s * s >= (R + shadow) * (R + shadow);
}
// the band of theta (degrees) where the layer is lit and above the horizon for the sun's depression delta: [lo, hi], or null
export function visibleBand(delta, h = H, shadow = 0) {
  const hi = critical(h); let lo = null; for (let th = 0; th <= hi + 1e-9; th += 0.02) if (lit(th, delta, h, shadow)) { lo = th; break; }
  return lo === null ? null : [lo, hi];
}
// elevations (degrees) of the visible band edges: [lowest, highest] or null
export function visibleElevations(delta, h = H, shadow = 0) { const b = visibleBand(delta, h, shadow); return b ? [elevationOf(b[1], h), elevationOf(b[0], h)] : null; }
// colour (linear rgb, hue only, brightest channel 1) and relative brightness of the sunlight on a cloud at height h whose local sun depression is d (degrees; negative: sun above the cloud's horizon)
const ccache = new Map();
export function cloudLight(d, h = H) {
  const key = Math.round(d * 4) + '|' + h; if (ccache.has(key)) return ccache.get(key);
  const Q = [0, 0, 6371 + h], sun = [0, Math.cos(-d * D2R), Math.sin(-d * D2R)], col = columns(Q, sun, 60); let out = null;
  if (col) { const p = { ...SKYDEF, aerosol: 0.04 }, spec = LAMBDAS.map((nm, k) => SUN0[k] * Math.exp(-tauOf(col, nm, p)) * (550 / nm) ** 3), rgb = linearRGB(spec), m = Math.max(...rgb, 1e-30); out = { hue: rgb.map((v) => v / m), Y: 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] }; }
  ccache.set(key, out); return out;
}
// ---- the season: temperatures and the frost point
// pressure (Pa) at height z (km): about 1 Pa at 80 km, falling with a scale height of 6 km there (rough fit to the standard atmosphere)
export const pressure = (z) => 1.05 * Math.exp(-(z - 80) / 5.8);
// saturation vapour pressure over ice (Pa), Murphy and Koop 2005
export const pIce = (T) => Math.exp(9.550426 - 5723.265 / T + 3.53068 * Math.log(T) - 0.00728332 * T);
// the temperature (K) at which a mixing ratio x of water vapour at height z (km) is at saturation over ice (bisection)
export function frostPoint(z, x = 4e-6) { const target = x * pressure(z); let lo = 100, hi = 250; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (pIce(m) > target) hi = m; else lo = m; } return (lo + hi) / 2; }
// a smooth temperature profile (K) of the middle atmosphere at 60 N: stratopause 265 K at 50 km, a mesopause of temperature tm at height zm, rising again above; summer: tm 130 K at 88 km, winter: 185 K at 100 km
export function temperature(z, tm, zm) { if (z <= 50) return 265 - 2 * (50 - z); const f = Math.min(1, (z - 50) / (zm - 50)); if (z <= zm) return 265 + (tm - 265) * (3 * f * f - 2 * f * f * f); return tm + 3.2 * (z - zm); }
export const SUMMER = { tm: 130, zm: 88 }, WINTER = { tm: 185, zm: 100 };
// mesopause temperature through the year at 60 N: 130 K at day 193 (11 days after the solstice) rising to 190 K in winter, shaped so that it stays below the frost point for about ten weeks
export const mesopauseT = (d) => 130 + 60 * ((1 - Math.cos((2 * Math.PI * (d - 193)) / 365)) / 2) ** 0.56;
// the days of the year when the mesopause is colder than the frost point at 83 km (a few ppmv of water vapour): [first, last]
export function season(x = 4e-6) { const tf = frostPoint(83, x); let a = null, b = null; for (let d = 1; d <= 365; d++) if (mesopauseT(d) < tf) { if (a === null) a = d; b = d; } return a === null ? null : [a, b, tf]; }
