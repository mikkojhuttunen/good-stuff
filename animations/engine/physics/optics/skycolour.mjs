// skycolour: the colour of the clear sky and of the sun, single scattering in a spherical atmosphere, in the vertical plane through the sun. Pure functions, no DOM.
// Air (Rayleigh, scale height 8 km, vertical optical depth 0.0086 lambda^-4 (1 + 0.0113 lambda^-2 + 0.00013 lambda^-4), lambda in micrometres), aerosol (Angstrom 1.3, scale height 1.5 km, Henyey-Greenstein g = 0.7,
// single-scattering albedo 0.95) and an ozone layer (a thin shell at 22 km, Chappuis band, 0.3 cm-atm; the cross sections are an approximate table). Sunlight is a 5778 K blackbody; colours go through the CIE 1931
// observer (the analytic fit of Wyman, Sloan and Shirley 2013) to sRGB, white balanced so that the sunlight above the atmosphere is white.
// Geometry (2D, the sun in the plane): the observer at (0, Re); a ray has an elevation e (degrees) towards the sun's side (side = +1) or the opposite side (side = -1); the sun is at elevation h.
const D2R = Math.PI / 180, RE = 6371, TOP = 100, HR = 8, HA = 1.5, OZR = RE + 22, G = 0.7, SSA = 0.95;
export const LAMBDAS = []; for (let l = 400; l <= 700; l += 20) LAMBDAS.push(l);
export const rayleighTau = (nm) => { const l = nm / 1000; return 0.008569 * l ** -4 * (1 + 0.0113 * l ** -2 + 0.00013 * l ** -4); };
const OZ = [[380, 0], [450, 0.014], [500, 0.045], [550, 0.085], [600, 0.12], [650, 0.05], [700, 0.02], [800, 0.005]];
export function ozoneTau(nm, column = 0.3) { let i = 0; if (nm <= OZ[0][0]) return 0; while (i < OZ.length - 2 && nm > OZ[i + 1][0]) i++; const [a, b] = [OZ[i], OZ[i + 1]]; return column * (a[1] + (b[1] - a[1]) * (nm - a[0]) / (b[0] - a[0])); }
export const aerosolTau = (nm, tau550 = 0.08) => tau550 * (550 / nm) ** 1.3;
export const planck = (nm, T = 5778) => { const l = nm * 1e-9; return 1 / (l ** 5 * (Math.exp(1.4388e-2 / (l * T)) - 1)); };
const g = (x, mu, s1, s2) => Math.exp(-0.5 * ((x - mu) / (x < mu ? s1 : s2)) ** 2);
export const cmf = (nm) => [1.056 * g(nm, 599.8, 37.9, 31.0) + 0.362 * g(nm, 442.0, 16.0, 26.7) - 0.065 * g(nm, 501.1, 20.4, 26.2), 0.821 * g(nm, 568.8, 46.9, 40.5) + 0.286 * g(nm, 530.9, 16.3, 31.1), 1.217 * g(nm, 437.0, 11.8, 36.0) + 0.681 * g(nm, 459.0, 26.0, 13.8)];
const toLin = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z];
const xyz = (spec) => { let X = 0, Y = 0, Z = 0; spec.forEach((v, i) => { const c = cmf(LAMBDAS[i]); X += v * c[0]; Y += v * c[1]; Z += v * c[2]; }); return [X, Y, Z]; };
export const SUN0 = LAMBDAS.map((l) => planck(l));
const Y0 = xyz(SUN0)[1], WB = toLin(xyz(SUN0)).map((v) => Y0 / v);
// spectrum -> linear RGB (white balanced: the sun above the atmosphere is white with luminance 1) and the luminance relative to it
export function linearRGB(spec) { const l = toLin(xyz(spec)); return l.map((v, i) => Math.max(0, v * WB[i] / Y0)); }
export const luminance = (spec) => xyz(spec)[1] / Y0;
export const srgb = (v) => { const c = Math.max(0, Math.min(1, v)); return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055); };
export const toHex = ([r, g2, b]) => '#' + [r, g2, b].map((v) => Math.round(srgb(v)).toString(16).padStart(2, '0')).join('');
// colour for display: the radiance is multiplied by the exposure e and compressed with x / (1 + x) in the luminance only, so the hue and saturation are kept
export function displayColour(spec, e = 1) { const rgb = linearRGB(spec), Y = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2], x = Y * e, f = Y > 0 ? (x / (1 + x)) / Y : 0; let c = rgb.map((v) => v * f); const m = Math.max(...c); if (m > 1) c = c.map((v) => v / m); return toHex(c); }
// the hue of a spectrum alone (brightest channel set to 1), for colour swatches of the sun
export function chroma(spec) { const rgb = linearRGB(spec), m = Math.max(...rgb, 1e-12); return toHex(rgb.map((v) => v / m)); }

// ---- geometry
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], at3 = (P, d, s) => [P[0] + d[0] * s, P[1] + d[1] * s, P[2] + d[2] * s], norm2 = (a) => Math.hypot(a[0], a[1], a[2]);
function exitDist(P, d, R) { const b = dot3(P, d), c = dot3(P, P) - R * R, disc = b * b - c; return disc < 0 ? null : [-b - Math.sqrt(disc), -b + Math.sqrt(disc)]; }
const alt = (P) => norm2(P) - RE;
// column densities (km of sea-level-equivalent air) along a ray from P in direction d out of the atmosphere: { R, A, O } or null if the ground is hit first
export function columns(P, d, N = 36) {
  const ground = exitDist(P, d, RE - 1e-6); if (ground && ground[1] > 1e-6 && ground[0] > 1e-6) return null;
  const top = exitDist(P, d, RE + TOP), L = top[1]; let R = 0, A = 0, prev = 0;
  for (let i = 1; i <= N; i++) { const u = i / N, s = L * u * u, ds = s - prev, m = (s + prev) / 2, Q = at3(P, d, m), z = Math.max(0, alt(Q)); R += Math.exp(-z / HR) * ds; A += Math.exp(-z / HA) * ds; prev = s; }
  // ozone: path factor through the shell at 22 km (one crossing from below, two for a ray that dips from above)
  let O = 0; const sh = exitDist(P, d, OZR); if (sh) for (const s of sh) if (s > 1e-6) { const Q = at3(P, d, s); O += 1 / Math.max(0.06, Math.abs(dot3(Q, d) / OZR)); }
  return { R, A, O };
}
export const tauOf = (col, nm, p) => col.R / HR * rayleighTau(nm) + col.A / HA * aerosolTau(nm, p.aerosol) + col.O * (p.ozone ? ozoneTau(nm, p.column) : 0);
export const DEFAULTS = { aerosol: 0.08, ozone: true, column: 0.3 };

// radiance spectrum (relative, SUN0 units) of the sky in the direction with elevation e and azimuth phi (degrees from the sun's azimuth: 0 towards the sun, 180 away from it) for the sun at elevation h
export function skySpectrum3(e, phi, h, opts = {}) {
  const p = { ...DEFAULTS, ...opts }, O = [0, 0, RE], ee = e * D2R, ph = phi * D2R, d = [Math.cos(ee) * Math.sin(ph), Math.cos(ee) * Math.cos(ph), Math.sin(ee)], sun = [0, Math.cos(h * D2R), Math.sin(h * D2R)], cg = dot3(d, sun);
  const top = exitDist(O, d, RE + TOP)[1], N = 28, out = LAMBDAS.map(() => 0), phaseR = 3 / (16 * Math.PI) * (1 + cg * cg), phaseA = (1 - G * G) / (4 * Math.PI * (1 + G * G - 2 * G * cg) ** 1.5);
  const ground = e < 0 ? exitDist(O, d, RE - 1e-6) : null, Lmax = ground && ground[1] > 0 ? Math.max(0, ground[0]) : top;
  let prev = 0;
  for (let i = 1; i <= N; i++) {
    const u = i / N, s = Lmax * u * u, ds = s - prev, m = (s + prev) / 2, Q = at3(O, d, m), z = Math.max(0, alt(Q)); prev = s;
    const cs = columns(Q, sun, 20); if (!cs) continue;
    const colV = { R: 0, A: 0, O: 0 };
    // view-ray column from the observer to Q, and the ozone factor of the view ray up to Q
    colV.R = 0; colV.A = 0; { let p0 = 0; const M = 10; for (let j = 1; j <= M; j++) { const sj = m * j / M, sm = (sj + p0) / 2, Qj = at3(O, d, sm), zj = Math.max(0, alt(Qj)); colV.R += Math.exp(-zj / HR) * (sj - p0); colV.A += Math.exp(-zj / HA) * (sj - p0); p0 = sj; } }
    { const sh = exitDist(O, d, OZR); if (sh) for (const t of sh) if (t > 1e-6 && t < m) { const Qs = at3(O, d, t); colV.O += 1 / Math.max(0.06, Math.abs(dot3(Qs, d) / OZR)); } }
    const dens = Math.exp(-z / HR), densA = Math.exp(-z / HA);
    LAMBDAS.forEach((nm, k) => {
      const betaR = rayleighTau(nm) / HR, betaA = aerosolTau(nm, p.aerosol) / HA * SSA, T = Math.exp(-tauOf(cs, nm, p) - tauOf(colV, nm, p));
      out[k] += SUN0[k] * T * (betaR * dens * phaseR + betaA * densA * phaseA) * ds;
    });
  }
  return out;
}
// the sky in the sun's vertical plane: side +1 towards the sun, -1 away from it
export const skySpectrum = (e, side, h, opts = {}) => skySpectrum3(e, side > 0 ? 0 : 180, h, opts);
// direct sunlight at the ground (spectrum in SUN0 units, relative to the sun above the atmosphere) for the sun at elevation h >= -1
export function sunSpectrum(h, opts = {}) { const p = { ...DEFAULTS, ...opts }, c = columns([0, 0, RE], [0, Math.cos(h * D2R), Math.sin(h * D2R)], 80); return LAMBDAS.map((nm, k) => (c ? SUN0[k] * Math.exp(-tauOf(c, nm, p)) : 0)); }
export const airMass = (h) => { const c = columns([0, 0, RE], [0, Math.cos(h * D2R), Math.sin(h * D2R)], 80); return c ? c.R / HR : Infinity; };
// colour of a single wavelength (nm) for drawing a spectrum: the out-of-gamut parts are clipped, the brightest channel is set to 1
export function wavelengthColour(nm) { const l = toLin(cmf(nm)).map((v) => Math.max(0, v)), m = Math.max(...l, 1e-9); return toHex(l.map((v) => v / m)); }
// exposure that partly adapts to the brightness: 60 at the daylight zenith luminance 0.013, falling with the 0.7 power of the luminance (so twilight is darker, but not black)
export const adaptExposure = (Y) => 60 * (0.013 / Math.max(Y, 1e-9)) ** 0.7;
// ozone path factor for sunlight at elevation h seen from the ozone layer's height straight above the observer (a thin shell at 22 km): the slant factor of the absorption
export const ozonePath = (h) => { const c = columns([0, 0, RE + 20], [0, Math.cos(h * D2R), Math.sin(h * D2R)], 6); return c ? c.O : Infinity; };
// Earth's shadow: the altitude (km) at which the line of sight with elevation e and azimuth phi (from the sun's azimuth) leaves the Earth's shadow for the sun at elevation h; 0 if the ray is never in shadow
// and TOP (100) if it is in shadow all the way out of the atmosphere. (Without refraction; a point is in shadow when the ray from it to the sun hits the ground.)
export function shadowHeight(e, phi, h) {
  const O = [0, 0, RE], ee = e * D2R, ph = phi * D2R, d = [Math.cos(ee) * Math.sin(ph), Math.cos(ee) * Math.cos(ph), Math.sin(ee)], sun = [0, Math.cos(h * D2R), Math.sin(h * D2R)];
  const top = exitDist(O, d, RE + TOP)[1]; let last = 0;
  for (let s = 0; s <= top; s += 1) { const Q = at3(O, d, s), gr = exitDist(Q, sun, RE - 1e-6); if (gr && gr[1] > 1e-6 && gr[0] > 1e-6) last = Math.max(0, alt(Q)); }
  return Math.min(TOP, last);
}
