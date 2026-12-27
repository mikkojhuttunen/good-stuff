// Two pots side by side and their water temperatures in one graph.
import { pot, hobTop } from '../../engine/kitchen.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { dot, dotted } from '../../engine/board.mjs';
import { say, DASH } from '../../engine/pair.mjs';
import { clock } from './setup.mjs';
export function duel(e, { runs, watts, t, end }) {
  const { P, o, k, T, add, fmt } = e, kinds = ['plate', 'induction'], col = [P.main, P.accent], X = [290, 740], out = [];
  kinds.forEach((kind, i) => { const r = runs[kind], u = Math.min(t, r.tEnd), q = r.at(u), done = t >= r.tEnd - 1e-6; out.push({ T: q.T[2], done }); add(hobTop(P, o, { x: X[i] * k, y: 640 * k, k, kind, T: q.T[0], on: t > 0 && !done ? 1 : 0 }), pot(P, o, { x: X[i] * k, y: 640 * k, k, T: q.T[2], steam: done ? 1 : 0 })); say(e, X[i], 300, T[kind], 38, col[i]); say(e, X[i], 348, fmt(watts[i] / 1000, 1).replace(/[.,]0$/, '') + ' kW', 34, P.ink); say(e, X[i], 800, fmt(q.T[2], 0) + ' °C', 60, col[i]); if (done) say(e, X[i], 865, clock(r.tEnd), 44, P.ink); });
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, end], ylim: [0, 112], xlabel: T.minutes, ylabel: T.water, k, ticks: { x: Array.from({ length: Math.floor(end / 2) + 1 }, (_, i) => [2 * i, String(2 * i)]), y: [20, 60, 100].map(v => [v, String(v)]) } }); add(g.axes, dotted([g.tf([0, 100]), g.tf([end, 100])], P.ink, k, 2));
  kinds.forEach((kind, i) => { const r = runs[kind], m = Math.min(t, r.tEnd) / 60, n = 60; if (m > 0) add(curve(Array.from({ length: n + 1 }, (_, j) => (m * j) / n).map(x => [x, r.at(60 * x).T[2]]), g.tf, col[i], 6, k, i ? '' : DASH(k))); add(dot(g.tf([m, r.at(60 * m).T[2]]), col[i], k)); }); return out;
}
