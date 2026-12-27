// optics/snell: refraction at a flat surface, the critical angle, a step-index fibre as rays, and the fastest path. Angles in degrees, SI units.
import { fresnelR } from './raytrace.mjs';
export const C = 299792458, D = Math.PI / 180;
export const refract = (a, n1, n2) => { const s = (n1 / n2) * Math.sin(a * D); return s > 1 + 1e-12 ? null : Math.asin(Math.min(1, s)) / D; };     // null: total internal reflection
export const critical = (n1, n2) => Math.asin(n2 / n1) / D;
export const reflected = (a, n1, n2) => { const b = refract(a, n1, n2); return b === null ? 1 : fresnelR(Math.cos(a * D), Math.cos(b * D), n1, n2); };        // share of unpolarised light
// Fibre with core n1 and cladding n2, light coming from air at the angle `a` to the axis.
export const enter = (a, { n1, n2 }) => { const inside = refract(a, 1, n1), wall = 90 - inside; return { inside, wall, limit: critical(n1, n2), stays: wall >= critical(n1, n2) - 1e-9 }; };
// A ray that has left the core: its angle at the outer side of the cladding, and the critical angle there against air. It would not get out; the plastic coating takes it.
export const leaked = (a, { n1, n2 }) => ({ angle: refract(enter(a, { n1, n2 }).wall, n1, n2), limit: critical(n2, 1) });
export const cone = ({ n1, n2 }) => Math.asin(Math.sqrt(n1 * n1 - n2 * n2)) / D;                                                                       // largest angle that stays (half of the cone)
export const bounces = (a, fibre, length, diameter) => (length * Math.tan(enter(a, fibre).inside * D)) / diameter;
export const spread = ({ n1, n2 }, length) => ((n1 * length) / C) * (n1 / n2 - 1);                                                                      // arrival of the steepest guided ray after the straight one, s
export const delay = (n, length) => (n * length) / C;
export const left = (dBkm, km) => 10 ** ((-dBkm * km) / 10);                                                                                           // share of the power left
// Fastest way from a point h1 above a border to a point h2 below it and d further along, at the speeds v1 and v2. x: where the border is crossed.
export const time = ({ h1, h2, d, v1, v2 }, x) => Math.hypot(h1, x) / v1 + Math.hypot(h2, d - x) / v2;
export function fastest(q) { let a = 0, b = q.d; const slope = x => x / (q.v1 * Math.hypot(q.h1, x)) - (q.d - x) / (q.v2 * Math.hypot(q.h2, q.d - x)); for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (slope(m) > 0) b = m; else a = m; } const x = (a + b) / 2; return { x, t: time(q, x), a: Math.atan2(x, q.h1) / D, b: Math.atan2(q.d - x, q.h2) / D }; }
