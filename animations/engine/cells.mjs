// cells: how a lithium-ion cell looks from the outside and what moves inside. The physics is in physics/battery.mjs; this module only draws.
// Same rules as circuit.mjs. Ions are red with a + sign, electrons small and blue with a − sign.
//   can(P, o, { x, y, k, length, r, level, turn, open })   round cell, plus end to the right (turn: degrees); level 0..1 fills it; open: the wound layers show in the colours of inside(), no level
//   inside(P, o, { x, y, k, moves, device })               cross-section with 12 lithium ions; moves[i] 0 = in the graphite, 1 = in the oxide;
//                                                          device: '' (a gap for your own part), the wire is broken there by `gap` px
//   SITES, ionAt(i, m), electronAt(i, m)                   the places used, in px of the cross-section (origin: middle of the separator, layers' centre)
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
import { materials, brush } from './circuit.mjs';

const put = (x, y, s, turn = 0) => '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')' + (turn ? ' rotate(' + r1(turn) + ')' : '') + '">' + s + '</g>';
export function can(P, o, { x, y, k = 1, length = 190, r = 42, level = 1, turn = 0, open = false }) {
  const M = materials(P, o.materials), G = brush(M, k), h = length / 2, ins = 9, w = length - 2 * ins, sign = (cx, plus) => G.line([[cx - 9, 0], [cx + 9, 0]], { w: 4 }) + (plus ? G.line([[cx, -9], [cx, 9]], { w: 4 }) : '');
  let body = G.rect(h, -r * 0.36, 11, r * 0.72, { rx: 3, fill: M.metal }) + G.rect(-h, -r, length, 2 * r, { rx: 12, fill: M.paper });
  if (!open && level > 0.005) body += G.rect(-h + ins, -r + ins, w * Math.min(1, level), 2 * (r - ins), { rx: 5, fill: mix(P.accent, P.ground, 0.38), stroke: false });
  if (open) { const x0 = -h * 0.35, W = h * 1.05, n = 9, H = (2 * r) / n, col = [M.copper, M.dark, M.paper, mix(P.extra, P.ground, 0.6), M.metal]; body += G.rect(x0, -r, W, 2 * r, { fill: M.paper }); for (let i = 0; i < n; i++) body += G.rect(x0, -r + i * H, W, H, { fill: col[i < 5 ? i : 8 - i], w: 1.5 }); body += G.rect(x0, -r, W, 2 * r, {}); return put(x, y, body + sign(-h + 26, false) + sign(h - 18, true), turn); }
  return put(x, y, body + sign(-h + 26, false) + sign(h - 26, true), turn);
}

const ROW = 75, COL = 72, Y = r => (r - 1.5) * ROW, XL = c => -302 + COL * c, XR = c => 158 + COL * c, EDGE = 352, WIRE = -260;
// The site nearest the separator empties first; the far end of the oxide fills first.
export const SITES = Array.from({ length: 12 }, (_, i) => { const c = 2 - Math.floor(i / 4), r = [1, 2, 0, 3][i % 4]; return { from: [XL(c), Y(r)], to: [XR(c), Y(r)] }; });
export const ionAt = (i, m) => { const { from, to } = SITES[i]; return [from[0] + (to[0] - from[0]) * m, from[1]]; };
const route = i => { const { from, to } = SITES[i], y = from[1] - 21; return [[from[0] + 24, y], [-EDGE, y], [-EDGE, WIRE], [EDGE, WIRE], [EDGE, y], [to[0] + 24, y]]; };
export function electronAt(i, m) {
  const p = route(i), L = p.slice(1).map((q, j) => Math.hypot(q[0] - p[j][0], q[1] - p[j][1])); let s = L.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, m));
  for (let j = 0; j < L.length; j++) { if (s <= L[j] || j === L.length - 1) { const t = Math.min(1, s / L[j]); return [p[j][0] + (p[j + 1][0] - p[j][0]) * t, p[j][1] + (p[j + 1][1] - p[j][1]) * t]; } s -= L[j]; }
}
export function inside(P, o, { x, y, k = 1, moves, gap = 60 }) {
  const M = materials(P, o.materials), G = brush(M, k), H = 2 * ROW, oxide = mix(P.extra, P.ground, 0.55); let out = G.rect(-EDGE, -H - 14, 2 * EDGE, 2 * H + 28, { fill: mix(P.lens || P.accent, P.ground, P.lens ? 0.6 : 0.2), w: 3 });
  for (let i = 0; i < 5; i++) { const yy = -H + i * ROW; out += G.rect(-EDGE, yy - 6, 260, 12, { fill: M.dark, stroke: false, rx: 3 }) + G.rect(EDGE - 260, yy - 9, 260, 18, { fill: oxide, w: 2, rx: 3 }); }
  for (let i = 0; i < 12; i++) out += G.line([[0, -H - 4 + i * 26.4], [0, -H + 12 + i * 26.4]], { w: 5, stroke: M.metal });
  out += G.rect(-EDGE - 9, -H - 14, 18, 2 * H + 28, { fill: M.copper, w: 3 }) + G.rect(EDGE - 9, -H - 14, 18, 2 * H + 28, { fill: M.metal, w: 3 });
  out += G.line([[-EDGE, -H - 14], [-EDGE, WIRE], [-gap, WIRE]]) + G.line([[EDGE, -H - 14], [EDGE, WIRE], [gap, WIRE]]);
  const ball = (p, r, col, plus) => G.circle(p[0], p[1], r, { fill: col, w: 2.5 }) + G.line([[p[0] - r * 0.5, p[1]], [p[0] + r * 0.5, p[1]]], { w: 3, stroke: '#FFFFFF' }) + (plus ? G.line([[p[0], p[1] - r * 0.5], [p[0], p[1] + r * 0.5]], { w: 3, stroke: '#FFFFFF' }) : '');
  let ions = '', els = ''; moves.forEach((m, i) => { ions += ball(ionAt(i, m), 17, M.plus, true); const e = electronAt(i, m); if (!(Math.abs(e[0]) < gap && Math.abs(e[1] - WIRE) < 1)) els += ball(e, 11, M.minus, false); });
  return put(x, y, out + ions + els);
}
