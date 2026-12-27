// Compasses round a straight wire: the current turns them into a circle, stronger near the wire.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { EARTH, wiresB, wireB } from '../../../engine/physics/magnetism.mjs';
import { needle, wire, wireLines, head } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6, 9, 12.6]; const I = 20, C = [560, 570], U = 56, R = [2.4, 4.6], SPOTS = R.flatMap((r, j) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5 * j) * Math.PI) / 4; return [r * Math.cos(a), r * Math.sin(a)]; }));

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, now = I * (eio(seg(s, 1.4, 2.6)) - 2 * eio(seg(s, 4.2, 5.4)) + 2 * eio(seg(s, 6.6, 7.4))), wires = [{ x: 0, y: 0, I: now }], total = p => { const b = wiresB(wires, [p[0] / 100, p[1] / 100]); return [b[0], b[1] + EARTH]; };
  faded(e, seg(s, 7.6, 8), () => wireLines(e, wires, { lim: [-6.2, 6.2, -5, 5], at: C, scale: U, levels: [1.4, 3.5].map(r => -I * Math.log(r)), n: 80 }));
  for (const p of SPOTS) needle(e, C[0] + p[0] * U, C[1] - p[1] * U, total(p), 34); wire(e, ...C, Math.abs(now) < 0.3 ? 0 : Math.sign(now), 36); say(e, C[0], 905, T.current + ' ' + fmt(Math.abs(now), 0) + ' A' + (Math.abs(now) > 0.5 ? ', ' + (now > 0 ? T.towards : T.away) : ''), 38, dark(P.extra)); faded(e, 1 - seg(s, 1.2, 1.5), () => say(e, C[0], 268, T.north, 32, P.ink));
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 12.5], ylim: [0, 230], xlabel: T.distance, ylabel: T.field, k, ticks: { x: [0, 2, 4, 8, 12].map(v => [v, String(v)]), y: [0, 50, 100, 200].map(v => [v, String(v)]) } }), u = seg(s, 7.6, 8.8); faded(e, 1, () => { add(g.axes, dotted([g.tf([0, EARTH * 1e6]), g.tf([12.5, EARTH * 1e6])], P.ink, k, 4)); say(e, 1214, g.tf([0, EARTH * 1e6])[1] / k - 12, T.earthField, 27, P.ink, 'start'); if (u > 0) add(curve(Array.from({ length: 81 }, (_, i) => 1.8 + (u * 10.4 * i) / 80).map(r => [r, wireB(I, r / 100) * 1e6]), g.tf, P.accent, 6, k)); [2, 4, 8].forEach(r => { if (u > (r - 1.8) / 10.4) { const q = g.tf([r, wireB(I, r / 100) * 1e6]); add(dot(q, P.main, k, 13)); say(e, q[0] / k + 20, q[1] / k - 10, fmt(wireB(I, r / 100) * 1e6, 0) + ' µT', 32, P.main, 'start'); } }); });
  faded(e, seg(s, 10.2, 10.7), () => { const r = 62, p = a => ((C[0] + r * Math.cos(a)) * k).toFixed(1) + ' ' + ((C[1] - r * Math.sin(a)) * k).toFixed(1); add('<path d="M' + p(-0.5) + 'A' + r * k + ' ' + r * k + ' 0 1 0 ' + p(3.9) + '" fill="none" stroke="' + P.main + '" stroke-width="' + 10 * k + '"/>' + head(e, C[0] + r * Math.cos(4), C[1] - r * Math.sin(4), [-Math.sin(4), Math.cos(4)], P.main, 30)); say(e, C[0], 952, T.thumb, 32, P.main); }); faded(e, seg(s, 10.2, 10.7), () => say(e, 1480, 915, 'B = µ₀ I / (2π r)'.replace('µ₀', T.mu), 42, P.accent)); return { now, near: wireB(I, 0.02) * 1e6, far: wireB(I, 0.04) * 1e6, line: wireB(500, 10) * 1e6, up: total([0, 2.4]) };
}
