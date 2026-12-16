// The Earth's shadow on the Moon in a lunar eclipse: the geometry of umbra and penumbra, and the reddish light that reaches the umbra through the Earth's atmosphere.
//   Rays from the Sun's disc (angular half-width s) pass the Earth's limb at tangent height h, are bent towards the shadow axis by the refraction delta(h) = (n - 1) exp(-h/H) sqrt(2 pi (R + h) / H)
//   (both sides of the limb, about 1.1 degrees at the ground), and reach the plane of the Moon at distance y from the axis:  y = R + h + d (alpha - delta(h)),  alpha in [-s, s] the ray's angle against the axis.
//   Flux conservation (a ring of limb heights dh maps to a ring dy): irradiance / sunlight = integral f(alpha) T(h, lambda) (b / y) (dh / dy) d alpha, with dy/dh = 1 + d delta / H: the atmosphere spreads
//   the light out thinly (typically 1e-4 to 1e-6 of full sunlight in the umbra). T is the transmission along the limb path (Rayleigh, aerosol, ozone from skycolour.mjs). Rays that pass above 100 km are not refracted.
import { LAMBDAS, SUN0, columns, tauOf, DEFAULTS as SKY, luminance, chroma, linearRGB, toHex } from './skycolour.mjs';
import { refractivity } from './refraction.mjs';

export const RE = 6371, D_MOON = 384400, R_MOON = 1737.4, R_SUN = 695700, D_SUN = 1.496e8, HR = 8.4, TOPH = 100;
export const SUN_HALF = Math.asin(R_SUN / D_SUN);                                     // radians, 0.2666 degrees
export const SUN_PAR = Math.asin(RE / D_SUN);                                           // the Sun's horizontal parallax
export const umbraRadius = (d = D_MOON) => RE - d * Math.tan(SUN_HALF - SUN_PAR);       // km, geometric umbra of the solid Earth at distance d
export const penumbraRadius = (d = D_MOON) => RE + d * Math.tan(SUN_HALF + SUN_PAR);
export const DANJON = 1.02;                                                           // the traditional enlargement of the umbra for the atmosphere
export const angularRadius = (km, d = D_MOON) => (Math.atan(km / d) * 180) / Math.PI * 60;   // arcmin
export const deflection = (h, nm) => refractivity(nm) * Math.exp(-h / HR) * Math.sqrt((2 * Math.PI * (RE + h)) / HR);   // radians, both sides of the limb
// ozone layer as a smooth Gaussian profile (centre 22 km, width 6 km): the slant column along the tangent path at height h, in units of the vertical column
const OZ_NORM = 6 * Math.sqrt(2 * Math.PI);
export function ozoneSlant(h) { let sum = 0; for (let x = 1; x < 1800; x += 2) { const z = Math.sqrt((RE + h) ** 2 + x * x) - RE; sum += Math.exp(-((z - 22) ** 2) / 72) * 2; } return (2 * sum) / OZ_NORM; }
// transmission along the limb path at tangent height h for wavelength nm (both halves of the path)
const tcache = new Map();
function tauTable(opts) {
  const key = JSON.stringify(opts); if (tcache.has(key)) return tcache.get(key);
  const p = { ...SKY, ...opts }, hs = [], tabs = [];
  for (let h = 0; h <= TOPH - 1e-9; h += 0.5) {
    const P = [0, 0, RE + h], c1 = columns(P, [1, 0, 0], 60), c2 = columns(P, [-1, 0, 0], 60), col = { R: c1.R + c2.R, A: c1.A + c2.A, O: ozoneSlant(h) };
    hs.push(h); tabs.push(LAMBDAS.map((nm) => tauOf(col, nm, p)));
  }
  const t = { hs, tabs }; tcache.set(key, t); return t;
}
export function transmission(h, nm, opts = {}) {
  const t = tauTable(opts), x = Math.max(0, Math.min(t.hs.length - 1.0001, h / 0.5)), i = Math.floor(x), f = x - i, l = (nm - LAMBDAS[0]) / (LAMBDAS[1] - LAMBDAS[0]), j = Math.max(0, Math.min(LAMBDAS.length - 1.0001, l)), jj = Math.floor(j), g = j - jj;
  const at = (a, b) => t.tabs[a][b] * (1 - g) + t.tabs[a][b + 1] * g; return Math.exp(-(at(i, jj) * (1 - f) + at(i + 1, jj) * f));
}
// the tangent height (km) of the ray that reaches the lunar plane at distance y from the axis with angle alpha, or null
export function solveHeight(y, alpha, nm, d = D_MOON) {
  const g = (h) => RE + h + d * (alpha - deflection(h, nm)) - y; if (g(0) > 0 || g(TOPH) < 0) return null;
  let lo = 0, hi = TOPH; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2;
}
// irradiance at distance y (km) from the axis, in units of full sunlight, at wavelength nm: direct part (the Sun's disc not hidden) + refracted part
export function irradiance(y, nm, opts = {}, d = D_MOON, N = 28) {
  const s = SUN_HALF; let sum = 0;
  const cdf = (a) => { const x = Math.max(-1, Math.min(1, a / s)); return 0.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI; };   // cumulative of the chord profile f = 2 sqrt(1 - (a/s)^2) / (pi s)
  const aDirect = (y - (RE + TOPH)) / d; sum += cdf(aDirect);                                                // rays passing above 100 km are straight
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, a = -s * Math.cos(Math.PI * u), w = (Math.PI / 2) * Math.sin(Math.PI * u) * s * (Math.PI / N);   // alpha = -s cos(pi u): dalpha = s pi sin(pi u) du
    const h = solveHeight(y, a, nm, d); if (h == null) continue;
    const f = (2 * Math.sqrt(1 - (a / s) ** 2)) / (Math.PI * s), dydh = 1 + (d * deflection(h, nm)) / HR;
    sum += f * s * Math.PI * Math.sin(Math.PI * u) / N * transmission(h, nm, opts) * ((RE + h) / Math.sqrt(y * y + 1100 * 1100)) / dydh;
  }
  return sum;
}
const scache = new Map();
export function spectrum(y, opts = {}, d = D_MOON) {   // relative to full sunlight, per LAMBDAS
  const key = JSON.stringify(opts) + '/' + d + '/' + Math.round(y / 25); if (scache.has(key)) return scache.get(key);
  const v = LAMBDAS.map((nm) => irradiance(Math.round(y / 25) * 25, nm, opts, d)); scache.set(key, v); return v;
}
export const lightOf = (y, opts) => { const S = spectrum(y, opts); return SUN0.map((v, i) => v * S[i]); };
export const brightness = (y, opts) => luminance(lightOf(y, opts));                                        // relative to full sunlight
export const scaleHex = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
export const displayLevel = (Y) => Math.max(0, Math.min(1, 0.08 + 0.92 * (Math.log10(Math.max(Y, 1e-9)) + 5.5) / 5.5));
export function moonColour(y, opts) { const L = lightOf(y, opts), Y = luminance(L); return scaleHex(chroma(L), displayLevel(Y)); }
// fraction of the Moon's diameter inside the umbra (the umbral magnitude) when its centre is at distance rho from the axis
export const umbralMagnitude = (rho, danjon = DANJON, d = D_MOON) => (umbraRadius(d) * danjon + R_MOON - rho) / (2 * R_MOON);
