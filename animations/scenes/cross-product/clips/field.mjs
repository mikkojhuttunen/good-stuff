// The same mathematics elsewhere: the area of a field from the coordinates of its corners.
import { say, faded, match } from '../../../engine/pair.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { seg, poly, eio } from '../../../engine/core.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { FIELD, DENT, fan, areaOf, cross } from '../../../engine/physics/elsewhere.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6, 9, 12.6]; const NAMES = ['A', 'B', 'C', 'D', 'E'], minus = v => String(v).replace('-', '−').replace('.', ',');

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, move = eio(seg(s, 10, 11.2)), F = FIELD.map((p, i) => [0, 1].map(j => p[j] + (DENT[i][j] - p[j]) * move)), parts = fan(F), g = plot(P, o, { x: 210 * k, y: 300 * k, w: 800 * k, h: 560 * k, xlim: [0, 100], ylim: [0, 70], k, ticks: { x: [0, 20, 40, 60, 80, 100].map(v => [v, String(v)]), y: [0, 20, 40, 60].map(v => [v, String(v)]) } }), at = p => g.tf(p).map(v => v / k), n0 = v => String(Math.round(v)).replace('-', '−'), C = [P.accent, P.extra, P.accent], op = [0.3, 0.4, 0.55];
  add(g.axes); say(e, 1040, 872, 'm', 30, P.ink, 'start'); add('<path d="' + poly(F.map(g.tf)) + 'Z" fill="' + P.accent + '" fill-opacity="' + 0.12 * (1 - seg(s, 6.4, 6.8)) + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '" stroke-linejoin="round"/>');
  parts.forEach((v, i) => faded(e, seg(s, 6.4 + 0.5 * i, 6.8 + 0.5 * i), () => { const neg = v < 0; add('<path d="' + poly([F[0], F[i + 1], F[i + 2]].map(g.tf)) + 'Z" fill="' + (neg ? P.main : C[i]) + '" fill-opacity="' + op[i] + '" stroke="' + (neg ? P.main : P.ink) + '" stroke-width="' + 3 * k + '"' + (neg ? ' stroke-dasharray="' + 10 * k + ' ' + 7 * k + '"' : '') + '/>'); if (move < 0.02) { const c = [0, 1].map(j => (F[0][j] + F[i + 1][j] + F[i + 2][j]) / 3), q = at(c); say(e, q[0] + 20, q[1] + 10, n0(v), 34, P.ink); } }));
  const vec = seg(s, 3.8, 4.2) * (1 - seg(s, 6.2, 6.5)); faded(e, vec, () => { const a = at(F[0]), b = at(F[1]), c = at(F[2]), d = [b[0] + c[0] - a[0], b[1] + c[1] - a[1]]; add('<path d="' + poly([F[0], F[1], F[2]].map(g.tf)) + 'Z" fill="' + P.extra + '" fill-opacity=".45"/>'); arrow(e, a, b, P.accent, 9); arrow(e, a, c, P.main, 9); say(e, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 18, 'a', 40, P.accent); say(e, (a[0] + c[0]) / 2 - 10, (a[1] + c[1]) / 2 - 24, 'b', 40, P.main); });
  F.forEach((p, i) => { const q = at(p), d = i === 3 && move > 0.5 ? [6, 46] : [[-30, 34], [34, -14], [26, 12], [24, -10], [22, -18]][i]; add(dot([q[0] * k, q[1] * k], P.ink, k, 11)); say(e, q[0] + d[0], q[1] + d[1], NAMES[i], 36, P.ink); });
  faded(e, seg(s, 1.4, 1.8), () => { say(e, 1160, 330, T.corners, 32, P.ink, 'start'); F.forEach((p, i) => say(e, 1160 + 215 * (i % 3), 385 + 52 * Math.floor(i / 3), NAMES[i] + ' (' + Math.round(p[0]) + ', ' + Math.round(p[1]) + ')', 32, P.ink, 'start')); });
  faded(e, seg(s, 4.2, 4.6), () => { const a = [0, 1].map(j => FIELD[1][j] - FIELD[0][j]), b = [0, 1].map(j => FIELD[2][j] - FIELD[0][j]); if (move < 0.5) { say(e, 1160, 520, 'a = (' + a.map(minus).join(', ') + ')', 36, P.accent, 'start'); say(e, 1480, 520, 'b = (' + b.map(minus).join(', ') + ')', 36, P.main, 'start'); say(e, 1160, 580, T.half + ' (50 × 30 + 10 × 70) = ' + n0(cross(a, b) / 2), 36, dark(P.extra), 'start'); } else say(e, 1160, 520, T.sign, 34, P.main, 'start'); });
  match(e, { x: 1160, y: 860, rows: T.match }, seg(s, 5, 5.5)); faded(e, seg(s, 11.2, 11.6), () => say(e, 640, 560, '−240', 40, P.main)); faded(e, seg(s, 8, 8.5), () => { say(e, 1160, 680, T.sum, 32, P.ink, 'start'); say(e, 1160, 735, parts.map((v, i) => (i && v >= 0 ? '+ ' : i ? '− ' : '') + Math.abs(Math.round(v))).join(' '), 40, P.ink, 'start'); say(e, 1160, 820, n0(areaOf(F)) + ' m²', 60, P.main, 'start'); }); return { parts, area: areaOf(F), a: cross([50, -10], [70, 30]) / 2 };
}
