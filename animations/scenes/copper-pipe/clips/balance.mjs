// The braking force grows with the speed until it equals the weight.
import { arrow } from '../../../engine/plane.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { SET, G, massOf, dragK, finalSpeed, tau } from '../../../engine/physics/eddy.mjs';
import { pipe, falling } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6.2, 9.2, 12.6]; const V = finalSpeed() * 100, speedAt = s => (s < 6.6 ? 3 * seg(s, 1.4, 2.8) + (V - 3) * seg(s, 3.6, 5.6) : V + (11 - V) * seg(s, 6.8, 8.6) - (11 - V) * seg(s, 9.8, 11.4)), way = s => { let q = 0; for (let t = 0; t < s; t += 0.05) q += 0.05 * speedAt(t); return q; }, K = dragK(), MG = massOf() * G * 1000;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, v = speedAt(s), F = K * v * 10, X = 480, Y = 580, u = 0.86; pipe(e, { x: X, y0: 310, y1: 860, r: 84, w: 18 }); { const off = (9 * way(s)) % 60; let d = ''; for (let y = 860 - off; y > 312; y -= 60) if (y < 858) d += 'M' + (X - 102) * k + ' ' + (y * k).toFixed(1) + 'h' + 18 * k + 'M' + (X + 84) * k + ' ' + (y * k).toFixed(1) + 'h' + 18 * k; add('<path d="' + d + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>'); say(e, X, 970, T.camera, 28, P.ink); } falling(e, X, Y, 130, 130);
  arrow(e, [X - 34, Y + 74], [X - 34, Y + 74 + MG * u], P.ink, 13); say(e, X - 120, Y + 74 + MG * u - 40, 'G', 42, P.ink, 'end'); if (F > 4) { arrow(e, [X + 34, Y - 74], [X + 34, Y - 74 - F * u], P.main, 13); say(e, X + 120, Y - 74 - F * u + 50, 'F', 42, P.main, 'start'); } say(e, X, 930, T.speed + ' ' + fmt(v, 1) + ' cm/s', 40, dark(P.extra));
  const g = plot(P, o, { x: 1190 * k, y: 330 * k, w: 570 * k, h: 440 * k, xlim: [0, 12.5], ylim: [0, 330], xlabel: T.speedAxis, ylabel: T.force, k, ticks: { x: [0, 5, 10].map(q => [q, String(q)]), y: [0, 100, 200, 300].map(q => [q, String(q)]) } }); add(g.axes, dotted([g.tf([0, MG]), g.tf([12.5, MG])], P.ink, k, 5)); say(e, 1206, g.tf([0, MG])[1] / k - 16, T.weight, 30, P.ink, 'start'); const top = s < 3.4 ? v : s < 8.6 ? Math.max(v, 0) : 11; if (v > 0) add(curve([[0, 0], [top, K * top * 10]], g.tf, P.main, 6, k), dot(g.tf([v, F]), P.main, k, 14)); faded(e, seg(s, 5.6, 6), () => { const q = g.tf([V, MG]); add(dotted([q, g.tf([V, 0])], P.ink, k, 4)); say(e, q[0] / k + 14, g.tf([0, 30])[1] / k, fmt(V, 1), 34, P.main, 'start'); });
  const state = v < V - 0.05 ? 0 : v > V + 0.05 ? 2 : 1; faded(e, seg(s, 2, 2.4), () => say(e, 1480, 912, T.state[state], 36, state === 1 ? P.main : P.ink)); faded(e, seg(s, 11.2, 11.7), () => say(e, 1480, 960, 'v = G / k', 38, P.main)); return { v, F, V, MG, tau: tau() * 1000 };
}
