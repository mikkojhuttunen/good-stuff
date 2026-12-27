// The logarithm of carbon dioxide, and what the simple model leaves out: feedbacks.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { forcing, DT } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2, 3.8, 5.8, 8.6]; const NOW = 426.8, ECS = [2.5, 3, 4];   // IPCC AR6: best estimate and likely range for a doubling

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp, dark } = e, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 700 * k, h: 440 * k, xlim: [200, 1200], ylim: [0, 8.4], xlabel: T.ppm, ylabel: T.extra, k, ticks: { x: [280, 560, 840, 1120].map(v => [v, String(v)]), y: [0, 2, 4, 6, 8].map(v => [v, String(v)]) } }), end = 280 + 840 * clamp((s + 0.001) / 3.4, 0, 1); add(g.axes); add(dot(g.tf([280, 0]), P.ink, k, 13));
  add(curve(Array.from({ length: 81 }, (_, i) => 280 + ((end - 280) * i) / 80).map(c => [c, forcing(c)]), g.tf, P.main, 6, k)); for (const [c, prev] of [[560, 280], [1120, 560]]) if (end >= c - 1) { add(dotted([g.tf([c, forcing(prev)]), g.tf([c, forcing(c)])], P.accent, k, 5), dotted([g.tf([prev, forcing(prev)]), g.tf([c, forcing(prev)])], P.accent, k, 5), dot(g.tf([c, forcing(c)]), P.accent, k)); const m = g.tf([c, forcing(prev) + 1.3]); say(e, m[0] / k + (c > 1000 ? -16 : 16), m[1] / k, '+' + fmt(forcing(c) - forcing(prev), 1), 34, P.accent, c > 1000 ? 'end' : 'start'); }
  faded(e, seg(s, 4.4, 5), () => { const p = g.tf([NOW, forcing(NOW)]); add(dot(p, P.ink, k, 13)); say(e, p[0] / k - 20, p[1] / k - 26, '2025', 32, P.ink, 'end'); });
  faded(e, seg(s, 6.4, 7.2), () => { const Y = 770, U = 100, bar = (x, v, col) => add('<rect x="' + r1(x * k) + '" y="' + r1((Y - v * U) * k) + '" width="' + r1(150 * k) + '" height="' + r1(v * U * k) + '" fill="' + col + '" fill-opacity=".75" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); bar(1220, DT, P.extra); bar(1520, ECS[1], P.main); add('<path d="M' + r1(1170 * k) + ' ' + r1(Y * k) + 'H' + r1(1720 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/><path d="M' + r1(1595 * k) + ' ' + r1((Y - ECS[0] * U) * k) + 'V' + r1((Y - ECS[2] * U) * k) + 'M' + r1(1573 * k) + ' ' + r1((Y - ECS[0] * U) * k) + 'h' + r1(44 * k) + 'M' + r1(1573 * k) + ' ' + r1((Y - ECS[2] * U) * k) + 'h' + r1(44 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" fill="none"/>'); say(e, 1295, Y - DT * U - 18, fmt(DT, 0) + ' °C', 40, dark(P.extra)); say(e, 1690, Y - 285, fmt(3, 0) + ' °C', 40, P.main, 'start'); say(e, 1295, Y + 45, T.simple, 30, P.ink); say(e, 1595, Y + 45, T.feedback, 30, P.ink); say(e, 1470, 300, T.perDouble, 32, P.ink); }); return { now: forcing(NOW), step: forcing(560), DT, ecs: ECS };
}
