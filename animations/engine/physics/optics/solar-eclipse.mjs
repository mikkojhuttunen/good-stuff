// A total or annular solar eclipse: the geometry of the Moon's shadow, how much of the Sun is left, the Moon's irregular limb (Baily's beads), the corona.
//   umbra radius at distance x behind the Moon: R_moon - x (R_sun - R_moon) / D, negative beyond the apex of the cone (the antumbra, where the eclipse is annular); penumbra: R_moon + x (R_sun + R_moon) / D
//   the visible fraction of the Sun's light for a Moon of angular radius m (in solar radii) whose centre is d (solar radii) from the Sun's centre, with limb darkening I(mu) = 1 - u (1 - mu)
import { RE, R_MOON, R_SUN, D_SUN } from './eclipse.mjs';
export const V_MOON = 1.022, V_ROT = 0.4651;                 // km/s: the Moon's orbital speed, the Earth's surface speed at the equator
export const REL_RATE = 30.6;                                 // arcmin per hour: how fast the Moon moves against the Sun
export const SUN_RADIUS_ARCMIN = 16.0;
const sd = (dist) => D_SUN - dist;
export const umbraLength = (dist) => (sd(dist) * R_MOON) / (R_SUN - R_MOON);                       // km from the Moon's centre
export const umbraRadiusAt = (x, dist) => R_MOON - (x * (R_SUN - R_MOON)) / sd(dist);               // km, negative = antumbra
export const penumbraRadiusAt = (x, dist) => R_MOON + (x * (R_SUN + R_MOON)) / sd(dist);
export const nearDistance = (dist) => dist - RE;                                                   // Moon to the near surface point under it
export const sizeRatio = (dist) => (R_MOON / nearDistance(dist)) / (R_SUN / (D_SUN - RE));        // angular size Moon / Sun seen from the point under the Moon
export const isTotal = (dist) => umbraRadiusAt(nearDistance(dist), dist) > 0;
export const pathWidth = (dist) => 2 * Math.abs(umbraRadiusAt(nearDistance(dist), dist));        // km
export const groundSpeed = (latDeg = 0) => V_MOON - V_ROT * Math.cos((latDeg * Math.PI) / 180);  // km/s, roughly, under the sub-Moon point
export const maxDuration = (dist, latDeg = 0) => pathWidth(dist) / groundSpeed(latDeg);           // seconds on the central line (for total eclipses: of totality; for annular ones: of the annular phase)
export function fluxFraction(d, m, u = 0.6, N = 160) {
  let tot = 0, vis = 0;
  for (let i = 0; i < N; i++) {
    const r = (i + 0.5) / N, w = (1 - u * (1 - Math.sqrt(1 - r * r))) * r; tot += w;
    let c; if (d < 1e-9) c = r < m ? 1 : 0; else { const C = (r * r + d * d - m * m) / (2 * r * d); c = C >= 1 ? 0 : C <= -1 ? 1 : Math.acos(C) / Math.PI; }
    vis += w * (1 - c);
  }
  return vis / tot;
}
// a small deterministic irregular profile of the Moon's limb: the sum of harmonics k = 3..240 (a few big basins, many small mountains), scaled to a root mean square of 1
const LIMB = (() => { const a = []; let x = 12345; const rnd = () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return x / 4294967296; }; let ss = 0; for (let k = 3; k <= 240; k += 1) { const amp = k ** -0.25, ph = 2 * Math.PI * rnd(); a.push([k, amp, ph]); ss += amp * amp / 2; } return { a, norm: Math.sqrt(ss) }; })();
export const limbProfile = (theta) => LIMB.a.reduce((s, [k, amp, ph]) => s + amp * Math.cos(k * theta + ph), 0) / LIMB.norm;
export const LIMB_AMP = 0.0035;                                  // relative to the Sun's radius (about 2 arcsec: lunar mountains and valleys)
export const limbPolygon = (cx, cy, m, n = 1440) => Array.from({ length: n }, (_, i) => { const th = (2 * Math.PI * i) / n, r = m + LIMB_AMP * limbProfile(th); return [cx + r * Math.cos(th), cy + r * Math.sin(th)]; });
// corona streamers: angle, length (solar radii), width (radians): more of them near the equator (solar maximum would spread them)
export const streamers = (n = 16) => { let x = 777; const rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; return Array.from({ length: n }, (_, i) => { const eq = i < n - 4, ang = eq ? (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 1.5 : (rnd() < 0.5 ? 1 : -1) * Math.PI / 2 + (rnd() - 0.5) * 0.7; return { ang, len: eq ? 1.4 + 2.2 * rnd() : 0.9 + 0.8 * rnd(), wid: 0.07 + 0.08 * rnd() }; }); };
// point on the sphere (lat, lon degrees) in an orthographic view from the Sun centred on lon0, north up: [x, y, visible]
export const ortho = (lat, lon, lon0 = 0) => { const p = (lat * Math.PI) / 180, l = ((lon - lon0) * Math.PI) / 180; return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l) > 0]; };
