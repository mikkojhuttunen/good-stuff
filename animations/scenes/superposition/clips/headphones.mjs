// Noise cancelling: the opposite sound must come in time. The higher the tone, the smaller the delay that spoils it.
import { head } from '../../../engine/sounds.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { leftover, evenAt } from '../../../engine/physics/superposition.mjs';
import { rope, path, LONG } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.2, 6, 9, 12.6]; const DELAY = 1e-4, SPAN = 0.01, X = [340, 980];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, f = 200 + 800 * eio(seg(s, 6.8, 8.2)), d = DELAY * eio(seg(s, 4, 5)), anti = eio(seg(s, 1.6, 2.4)), t = x => ((x - X[0]) / (X[1] - X[0])) * SPAN, w = 2 * Math.PI * f, ph = s * 1.4, noise = x => Math.sin(w * t(x) - ph), inv = x => -anti * Math.sin(w * (t(x) - d) - ph), rest = leftover(f, d);
  add(head(P, { x: 190, y: 560, z: 1.05, k, phones: true })); [[380, noise, P.accent, T.noise, ''], [580, inv, P.main, T.anti, LONG(k)], [790, x => noise(x) + inv(x), P.ink, T.ear, '']].forEach(([y, h, c, name, dash], i) => { faded(e, i === 1 ? anti : 1, () => { path(e, [[X[0], y], [X[1], y]], P.ink, 2, 'stroke-opacity=".4"'); rope(e, h, ...X, y, 62, c, 6, dash, 4); say(e, X[0], y - 78, name, 32, c, 'start'); }); });
  say(e, 660, 910, fmt(f, 0) + ' Hz' + (d > 0 ? ', ' + T.late + ' ' + fmt(d * 1000, 1) + ' ms' : ''), 36, P.ink); const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 2200], ylim: [0, 1.4], xlabel: T.freq, ylabel: T.left, k, ticks: { x: [0, 500, 1000, 1500, 2000].map(v => [v, String(v)]), y: [[0, '0 %'], [0.5, '50 %'], [1, '100 %']] } }), all = seg(s, 9.8, 11.4); add(g.axes); faded(e, seg(s, 4.8, 5.3), () => add(dot(g.tf([f, rest]), P.main, k, 16))); add(dotted([g.tf([0, 1]), g.tf([2200, 1])], P.ink, k, 4)); say(e, 1220, g.tf([0, 1.05])[1] / k, T.none, 28, P.ink, 'start'); if (s > 5) { const top = Math.max(f, 2200 * all); add(curve(Array.from({ length: 81 }, (_, i) => (top * i) / 80).map(v => [v, leftover(v, DELAY)]), g.tf, P.main, 6, k)); } faded(e, seg(s, 11.2, 11.7), () => { const c = g.tf([evenAt(DELAY), 1]); add(dotted([g.tf([evenAt(DELAY), 0]), c], P.main, k, 4), dot(c, P.main, k, 11)); say(e, c[0] / k + 14, g.tf([0, 0.08])[1] / k, '1700', 28, P.main, 'start'); }); faded(e, seg(s, 5, 5.4), () => say(e, 1480, 915, T.remains + ' ' + fmt(rest * 100, 0) + ' %', 40, P.main)); return { f, rest, even: evenAt(DELAY), way: 340 * DELAY };
}
