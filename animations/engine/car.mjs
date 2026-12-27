// car: a simplified car from the side, drawn from a few parts, facing right. No real make or model.
//   car(P, o, { x, y, k, size, turn, cut, level, lights })   (x, y): the middle of the car on the road; size 'small' | 'medium' | 'large';
//                                                turn: wheel angle in radians; cut: the lower body is see-through, battery (filled to level) and motor show
//   portOf(size)                                 place of the charging port from (x, y), before scaling by k
//   station(P, o, { x, y, k, label })            charging post standing at (x, y)
//   cable(P, o, from, to, k)                     hanging cable between two points in px
//   hotplate(P, o, { x, y, r, k, on })           a hob plate from above, on 0..1; used as a unit of power
//   wheelTurn(px, size, k)                       wheel angle after rolling px on the page
import { r1, anchoredLabel } from './core.mjs';
import { mix } from './atoms.mjs';
import { materials, brush } from './circuit.mjs';

export const SIZES = { small: { L: 300, top: 150, roof: [-0.36, 0.1], nose: 92, paint: 'accent' }, medium: { L: 370, top: 146, roof: [-0.27, 0.1], nose: 88, paint: 'main' }, large: { L: 420, top: 178, roof: [-0.4, 0.12], nose: 112, paint: 'extra' } };
const R = 36, AX = 0.31, put = (x, y, s) => '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')">' + s + '</g>';
export const portOf = size => { const { L, nose } = SIZES[size]; return [-L * 0.41, -nose + 14]; };
export const wheelTurn = (px, k) => px / (R * k);
export function car(P, o, { x, y, k = 1, size = 'medium', turn = 0, cut = false, level = 1 }) {
  const M = materials(P, o.materials), G = brush(M, k), { L, top, roof, nose, paint } = SIZES[size], h = L / 2, col = mix(P[paint], P.ground, 0.62), a = roof[0] * L, b = roof[1] * L, foot = b + L * 0.17, back = Math.max(-h + 6, a - L * 0.09), n = v => r1(v);
  let out = G.path('M' + n(-h) + ' -34L' + n(-h) + ' ' + n(-nose + 12) + 'Q' + n(-h) + ' ' + n(-nose) + ' ' + n(back) + ' ' + n(-nose) + 'L' + n(a) + ' ' + n(-top + 8) + 'Q' + n(a + 4) + ' ' + n(-top) + ' ' + n(a + 18) + ' ' + n(-top) + 'L' + n(b) + ' ' + n(-top) + 'Q' + n(b + 12) + ' ' + n(-top) + ' ' + n(b + 20) + ' ' + n(-top + 9) + 'L' + n(foot) + ' ' + n(-nose) + 'L' + n(h - 26) + ' ' + n(-nose + 16) + 'Q' + n(h) + ' ' + n(-nose + 22) + ' ' + n(h) + ' ' + n(-nose + 42) + 'L' + n(h) + ' -34Z', { fill: col });
  const mid = (a + b) / 2 + 8, w = [[[a + 14, -nose - 3], [a + 22, -top + 14], [mid - 6, -top + 14], [mid - 6, -nose - 3]], [[mid + 6, -nose - 3], [mid + 6, -top + 14], [b + 6, -top + 14], [foot - 16, -nose - 3]]];
  for (const q of w) out += G.path('M' + q.map(p => p.map(n).join(' ')).join('L') + 'Z', { fill: mix(M.glass, M.paper, 0.7), w: 3 });
  out += G.line([[mid, -nose + 8], [mid, -40]], { w: 2.5 }) + G.rect(h - 14, -nose + 30, 12, 16, { rx: 4, fill: M.light, w: 2.5 });
  if (cut) { const x0 = -L * AX + R + 12, W = 2 * (L * AX - R - 12); out += G.rect(x0, -62, W, 30, { rx: 5, fill: M.paper }) + G.rect(x0 + 5, -57, (W - 10) * Math.max(0, Math.min(1, level)), 20, { rx: 2, fill: mix(P.accent, P.ground, 0.55), stroke: false }) + G.circle(-L * AX, -R - 38, 13, { fill: M.metal, w: 3 }); }
  for (const s of [-1, 1]) { const cx = s * AX * L; out += G.circle(cx, -R, R, { fill: M.dark }) + G.circle(cx, -R, R * 0.58, { fill: M.metal, w: 2.5 }); for (let i = 0; i < 5; i++) { const t = turn + (2 * Math.PI * i) / 5; out += G.line([[cx, -R], [cx + R * 0.52 * Math.cos(t), -R + R * 0.52 * Math.sin(t)]], { w: 4 }); } }
  return put(x, y, out);
}
export function station(P, o, { x, y, k = 1, label = '' }) {
  const M = materials(P, o.materials), G = brush(M, k); return put(x, y, G.rect(-44, -230, 88, 230, { rx: 12, fill: M.soft }) + G.rect(-28, -212, 56, 48, { rx: 5, fill: M.paper, w: 3 }) + G.path('M6 -150L-14 -112L-1 -112L-7 -82L15 -122L2 -122Z', { fill: M.light, w: 3 })) + (label ? anchoredLabel(P, o, x, y - 250 * k, label, (32 * k * 1920) / o.width, P.ink, 'middle') : '');
}
export const cable = (P, o, [x1, y1], [x2, y2], k = 1) => { const d = Math.max(y1, y2) + 70 * k; return '<path d="M' + r1(x1) + ' ' + r1(y1) + 'C' + r1(x1) + ' ' + r1(d) + ' ' + r1(x2) + ' ' + r1(d) + ' ' + r1(x2) + ' ' + r1(y2) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(9 * k) + '" stroke-linecap="round"/><circle cx="' + r1(x2) + '" cy="' + r1(y2) + '" r="' + r1(10 * k) + '" fill="' + P.ink + '"/>'; };
export function hotplate(P, o, { x, y, r = 32, k = 1, on = 0 }) { const M = materials(P, o.materials), G = brush(M, k); return put(x, y, G.circle(0, 0, r, { fill: M.dark }) + (on > 0 ? G.circle(0, 0, r - 4, { fill: P.main, alpha: r1(on * 10) / 10, stroke: false }) : '') + [0.66, 0.36].map(f => G.circle(0, 0, r * f, { stroke: on > 0.4 ? M.light : M.metal, w: 3 })).join('')); }
