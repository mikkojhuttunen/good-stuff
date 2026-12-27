// orbits: planet, Sun, paths and formulas for scenes about circular motion and gravity. Pure drawing; the numbers come from physics/orbits.mjs.
//   path(P, pts, { k, color, width, dash, op, close })      polyline in page units
//   body(P, { x, y, r, k, color, ring })                      a ball;  earth(P, { x, y, r, k, turn }): the Earth seen from the north pole, a mark turns with it
//   sector(P, c, pts, { k, color, op })                       area swept from c along pts
//   formula(e, x, y, parts, size, color)                      a line of symbols; a part ['r'] gets a small arrow on top (a vector). Returns the width in page units
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
import { say } from './pair.mjs';
const M = (pts, k) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * k) + ' ' + r1(p[1] * k)).join('');
export const path = (P, pts, { k = 1, color = P.ink, width = 4, dash = '', op = 1, close = false } = {}) => (pts.length < 2 ? '' : '<path d="' + M(pts, k) + (close ? 'Z' : '') + '" fill="none" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(width * k) + '" stroke-linejoin="round" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash.split(' ').map(v => r1(v * k)).join(' ') + '"' : '') + '/>');
export const body = (P, { x, y, r = 16, k = 1, color = P.main }) => '<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + color + '" stroke="' + P.ink + '" stroke-width="' + r1(Math.min(4, 1.5 + r / 12) * k) + '"/>';
export function earth(P, { x, y, r, k = 1, turn = 0 }) { const a = -turn, q = (u, s) => [x + r * s * Math.cos(a + u), y + r * s * Math.sin(a + u)], land = mix('#5B8C5A', P.ground, 0.9), blob = (u, s, w) => { const [bx, by] = q(u, s); return '<circle cx="' + r1(bx * k) + '" cy="' + r1(by * k) + '" r="' + r1(r * w * k) + '" fill="' + land + '"/>'; }; return body(P, { x, y, r, k, color: mix(P.accent, P.ground, 0.45) }) + blob(0.1, 0.62, 0.24) + blob(0.55, 0.5, 0.2) + blob(2.4, 0.6, 0.22) + blob(2.9, 0.35, 0.18) + blob(4.4, 0.66, 0.2); }
export const sector = (P, c, pts, { k = 1, color = P.accent, op = 0.3 } = {}) => (pts.length < 2 ? '' : '<path d="' + M([c, ...pts], k) + 'Z" fill="' + color + '" fill-opacity="' + op + '" stroke="' + color + '" stroke-width="' + r1(2 * k) + '" stroke-linejoin="round"/>');
export function formula(e, x, y, parts, size, color) {
  let u = x; for (const p of parts) { const vec = Array.isArray(p), t = vec ? p[0] : p, w = [...t].reduce((s, c) => s + (c === ' ' ? 0.3 : /[²³.,]/.test(c) ? 0.32 : /[MGΔ=+−←]/.test(c) ? 0.72 : 0.5), vec ? 0.26 : 0) * size; if (t.trim()) say(e, u + w / 2, y, t, size, color); if (vec && e.o.text) { const h = y - size * 0.72, a = u + w / 2 - size * 0.24, b = u + w / 2 + size * 0.24; e.add(path(e.P, [[a, h], [b, h]], { k: e.k, color, width: size * 0.06 }), path(e.P, [[b - size * 0.12, h - size * 0.1], [b, h], [b - size * 0.12, h + size * 0.1]], { k: e.k, color, width: size * 0.06 })); } u += w; } return u - x;
}
