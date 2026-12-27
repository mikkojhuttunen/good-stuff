// Drawing for levers: people, a pivot, a plank, ground, a mark for the centre of mass. Page units.
import { r1 } from '../../engine/core.mjs';
import { mix } from '../../engine/atoms.mjs';
import { hatch } from '../../engine/surfaces.mjs';
export const rot = ([x, y], a, [cx, cy]) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c]; };   // a > 0: counterclockwise on the page
const line = (k, pts, c, w) => '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * k) + ' ' + r1(p[1] * k)).join('') + '" fill="none" stroke="' + c + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" stroke-linejoin="round"/>';
// Person with the feet (or, seated, the hips) at (x, y); h: height in page units; lean: turn with the plank; push: hands down at this point.
export function person({ P, k, add }, x, y, { h = 180, color = P.accent, seated = false, lean = 0, hand = null }) {
  const at = (u, v) => { const [a, b] = rot([x + u * h, y - v * h], lean, [x, y]); return [a, b]; }, w = Math.max(6, h * 0.055), hip = seated ? 0.02 : 0.47, neck = hip + 0.34, head = at(0, neck + 0.12), body = [at(0, hip), at(0, neck)];
  const legs = seated ? [[at(0, hip), at(0.2, hip), at(0.22, -0.2)], [at(0, hip), at(0.13, hip + 0.01), at(0.12, -0.2)]] : [[at(0, hip), at(-0.09, 0)], [at(0, hip), at(0.09, 0)]], sh = at(0, neck - 0.05), arms = hand ? [[sh, hand]] : seated ? [[sh, at(0.1, neck - 0.2), at(0.2, neck - 0.22)]] : [[sh, at(-0.11, neck - 0.27)], [sh, at(0.11, neck - 0.27)]];
  for (const [c, q] of [[P.ink, w + 6], [color, w]]) add([body, ...legs, ...arms].map(p => line(k, p, c, q)).join('')); add('<circle cx="' + r1(head[0] * k) + '" cy="' + r1(head[1] * k) + '" r="' + r1(h * 0.085 * k) + '" fill="' + mix(color, P.ground, 0.35) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>');
}
export function beam({ P, k, add }, a, b, w = 20, color = null) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / L) * (w / 2), ((b[0] - a[0]) / L) * (w / 2)], q = [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; add('<path d="M' + q.map(p => r1(p[0] * k) + ' ' + r1(p[1] * k)).join('L') + 'Z" fill="' + (color || mix(P.extra, P.ground, 0.6)) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>'); }
export const pivot = ({ P, k, add }, x, y, h = 70, color = null) => add('<path d="M' + r1(x * k) + ' ' + r1(y * k) + 'l' + r1(-h * 0.6 * k) + ' ' + r1(h * k) + 'h' + r1(h * 1.2 * k) + 'Z" fill="' + (color || mix(P.ink, P.ground, 0.3)) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
export const ground = ({ P, k, add }, x0, x1, y) => add(line(k, [[x0, y], [x1, y]], P.ink, 4), hatch(P, [[x0 * k, y * k], [x1 * k, y * k]], { k }));
export const mass = ({ P, k, add }, x, y, r = 17) => add('<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/><path d="M' + r1(x * k) + ' ' + r1(y * k) + 'v' + r1(-r * k) + 'a' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 1 ' + r1(r * k) + ' ' + r1(r * k) + 'zm0 0v' + r1(r * k) + 'a' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 1 ' + r1(-r * k) + ' ' + r1(-r * k) + 'z" fill="' + P.ink + '"/>');
// Length mark with a word: a thin line with ends from (x0, y) to (x1, y).
export const span = ({ P, k, add }, x0, x1, y, color = P.ink) => add(line(k, [[x0, y], [x1, y]], color, 4), line(k, [[x0, y - 12], [x0, y + 12]], color, 4), line(k, [[x1, y - 12], [x1, y + 12]], color, 4));
export { line };
