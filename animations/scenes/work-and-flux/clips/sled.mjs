// Only the part of the force along the way does work.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { arrow, angleArc, sled } from '../../../engine/plane.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { F, DEG, S, pull } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 5.2, 7.6, 12]; const RAD = Math.PI / 180, Y = 640, PX = 50, N1 = 4.4;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, way = S * (0.5 * eio(seg(s, 3, 5)) + 0.5 * eio(seg(s, 5.6, 7.4))), x = 220 + PX * way, R = [x + 78, Y - 40], c = F * N1 * Math.cos(DEG * RAD), h = F * N1 * Math.sin(DEG * RAD), split = seg(s, 1.2, 1.6);
  add('<path d="M' + 110 * k + ' ' + Y * k + 'H' + 1040 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>', sled(P, { x, y: Y, k })); faded(e, split, () => { add(dotted([[(R[0] + c) * k, (R[1] - h) * k], [(R[0] + c) * k, R[1] * k]], P.ink, k, 4)); arrow(e, R, [R[0] + c, R[1]], dark(P.extra), 9); say(e, R[0] + c + 14, R[1] + 10, fmt(F * Math.cos(DEG * RAD), 0) + ' N', 32, dark(P.extra), 'start'); }); arrow(e, R, [R[0] + c, R[1] - h], P.main, 10); say(e, R[0] + c / 2 - 34, R[1] - h / 2 - 34, F + ' N', 36, P.main); angleArc(e, { x: R[0], y: R[1], r: 92, to: DEG }); say(e, R[0] + 122, R[1] - 16, DEG + '°', 28, P.ink);
  if (way > 0.05) { add('<path d="M' + 220 * k + ' ' + 700 * k + 'H' + x * k + '" stroke="' + P.accent + '" stroke-width="' + 6 * k + '"/>'); for (const q of [220, x]) add('<path d="M' + q * k + ' ' + 688 * k + 'v' + 24 * k + '" stroke="' + P.accent + '" stroke-width="' + 6 * k + '"/>'); say(e, (220 + x) / 2, 748, fmt(way, way % 1 > 0.05 && way % 1 < 0.95 ? 1 : 0) + ' m', 34, P.accent); }
  faded(e, seg(s, 2.6, 3), () => say(e, 220, 850, T.work + ' = ' + fmt(F * Math.cos(DEG * RAD), 0) + ' N × ' + fmt(way, way % 1 > 0.05 && way % 1 < 0.95 ? 1 : 0) + ' m = ' + fmt(pull(way), 0) + ' J', 44, P.main, 'start'));
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 520 * k, h: 440 * k, xlim: [0, 10.4], ylim: [0, 560], xlabel: T.way, ylabel: T.workJ, k, ticks: { x: [0, 5, 10].map(v => [v, String(v)]), y: [0, 250, 500].map(v => [v, String(v)]) } }); add(g.axes, curve([[0, 0], [way, pull(way)]], g.tf, P.main, 7, k), dot(g.tf([way, pull(way)]), P.main, k, 14)); if (way > 9.9) say(e, g.tf([10, 0])[0] / k + 22, g.tf([0, 433])[1] / k + 12, '30°', 32, P.main, 'start');
  faded(e, seg(s, 9, 9.4), () => { for (const [d, dash] of [[0, '16 9'], [60, '3 11']]) { add(curve([[0, 0], [10, pull(10, d)]], g.tf, P.ink, 5, k, 'stroke-dasharray="' + dash.split(' ').map(v => v * k).join(' ') + '"')); say(e, g.tf([10, 0])[0] / k + 22, g.tf([0, pull(10, d)])[1] / k + (d ? 12 : -4), d + '°', 32, P.ink, 'start'); } say(e, 1440, 920, 'W = F s cos θ', 46, P.main); }); return { way, W: pull(way) };
}
