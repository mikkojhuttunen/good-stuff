// refraction: parts for pictures of light at a border between two materials and in a fibre. Page units, k scales to the frame.
//   ray(e, points, { color, width, op, head, dash })     light ray, with an arrow head in the middle of the last piece
//   slab(e, { x1, x2, y1, y2 })                          block of glass or water
//   halfDisc(e, { x, y, r })                             half disc of glass, flat side up: rays through the middle leave it straight
//   normal(e, { x, y, up, down })                        dotted normal of the surface
//   crests(e, { x, y, a, b, half, gap, n, front, back })  wave crests of a beam that crosses the line y: angles a and b (degrees), crest distance gap above and gap/n below; front: how far the first crest is
//   fibre(e, { x1, x2, y, core, clad, coat })            fibre from the side: core inside the cladding, coat: thickness of a plastic coating
//   zigzag({ x1, x2, y, half, slope, from })             points of a ray that is reflected between two walls
//   along(points, d)                                     the first d units of a path
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
const D = Math.PI / 180, S = (k, w, c) => ' stroke="' + c + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" stroke-linejoin="round"', M = (pts, k) => 'M' + pts.map(p => r1(p[0] * k) + ' ' + r1(p[1] * k)).join('L');
export const glass = P => mix(P.lens || P.accent, P.ground, 0.55);
export function ray({ P, k, add }, pts, { color = P.main, width = 8, op = 1, head = true, dash = '' } = {}) {
  if (pts.length < 2 || op < 0.005) return; const [a, b] = pts.slice(-2), L = Math.hypot(b[0] - a[0], b[1] - a[1]); let h = '';
  if (head && L > 60) { const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], z = 11 + width, m = [a[0] + u[0] * (L / 2 + z / 2), a[1] + u[1] * (L / 2 + z / 2)]; h = '<path d="' + M([m, [m[0] - u[0] * 1.7 * z - u[1] * z, m[1] - u[1] * 1.7 * z + u[0] * z], [m[0] - u[0] * 1.7 * z + u[1] * z, m[1] - u[1] * 1.7 * z - u[0] * z]], k) + 'Z" fill="' + color + '"/>'; }
  add('<g opacity="' + Math.round(op * 100) / 100 + '"><path d="' + M(pts, k) + '" fill="none"' + S(k, width, color) + (dash ? ' stroke-dasharray="' + dash.split(' ').map(v => r1(v * k)).join(' ') + '"' : '') + '/>' + h + '</g>');
}
export const slab = ({ P, k, add }, { x1, x2, y1, y2 }) => add('<rect x="' + r1(x1 * k) + '" y="' + r1(y1 * k) + '" width="' + r1((x2 - x1) * k) + '" height="' + r1((y2 - y1) * k) + '" fill="' + glass(P) + '"/><path d="' + M([[x1, y1], [x2, y1]], k) + '"' + S(k, 4, P.lensEdge || P.accent) + '/>');
export const halfDisc = ({ P, k, add }, { x, y, r }) => add('<path d="M' + r1((x - r) * k) + ' ' + r1(y * k) + 'A' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 0 ' + r1((x + r) * k) + ' ' + r1(y * k) + 'Z" fill="' + glass(P) + '"' + S(k, 4, P.lensEdge || P.accent) + '/>');
export const normal = ({ P, k, add }, { x, y, up = 250, down = 250 }) => add('<path d="' + M([[x, y - up], [x, y + down]], k) + '" stroke-dasharray="' + r1(3 * k) + ' ' + r1(12 * k) + '"' + S(k, 4, P.ink) + '/>');
export function crests({ P, k, add }, { x, y, a, b, half = 110, gap = 66, n = 1.5, front, back = 420, deep = 330, color = P.main }) {
  const sa = Math.sin(a * D), ca = Math.cos(a * D), sb = Math.sin(b * D), cb = Math.cos(b * D), h2 = (half * cb) / ca; let d = '';
  for (let s = front; s > -back; s -= gap) { const lo = Math.max(-half, (s * ca) / sa); if (lo < half) d += M([[x + s * sa + lo * ca, y + s * ca - lo * sa], [x + s * sa + half * ca, y + s * ca - half * sa]], k); const z = s / n, hi = Math.min(h2, (z * cb) / sb); if (hi > -h2 && z < deep) d += M([[x + z * sb - h2 * cb, y + z * cb + h2 * sb], [x + z * sb + hi * cb, y + z * cb - hi * sb]], k); }
  if (d) add('<path d="' + d + '" fill="none"' + S(k, 6, color) + '/>');
}
export function fibre({ P, k, add }, { x1, x2, y, core = 40, clad = 90, coat = 0 }) { const R = (h, f) => '<rect x="' + r1(x1 * k) + '" y="' + r1((y - h) * k) + '" width="' + r1((x2 - x1) * k) + '" height="' + r1(2 * h * k) + '" fill="' + f + '"' + S(k, 3, P.lensEdge || P.accent) + '/>'; if (coat) add(R(clad + coat, mix(P.ink, P.ground, 0.45))); add(R(clad, mix(P.ink, P.ground, 0.1)), R(core, glass(P))); }
export function zigzag({ x1, x2, y, half, slope, from = 0 }) { const pts = [[x1, y + from]]; let x = x1, v = from, s = slope; while (Math.abs(s) > 1e-9) { const to = s > 0 ? half : -half, X = x + (to - v) / s; if (X >= x2) break; pts.push([X, y + to]); x = X; v = to; s = -s; } pts.push([x2, y + v + s * (x2 - x)]); return pts; }
export function along(pts, d) { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d >= L) { out.push(b); d -= L; } else { if (d > 0) out.push([a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L]); break; } } return out; }
