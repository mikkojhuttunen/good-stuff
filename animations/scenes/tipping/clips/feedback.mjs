// A feedback goes round and round: each round adds a share f of the last one. Below one it stops, above one it does not.
import { ring } from '../../../engine/landscape.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, DASH } from '../../../engine/pair.mjs';
import { total } from '../../../engine/physics/tipping.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 1.5, 4, 6, 8.8]; const F = [0.6, 1.1];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, x = 520, y = 580, r = 215, step = Math.max(0, Math.min(11, s * 1.5)), hot = s > 0 && s < 7.4 ? 0.65 + 0.35 * Math.cos(2 * Math.PI * s * 1.5) : 1; add(ring(P, { x, y, r, k, color: P.main, op: hot, gap: 0.62 }));
  say(e, x, y - r + 10, T.warmer, 38, P.ink); say(e, x + 215, y + 122, T.vapour, 34, P.ink); say(e, x - 200, y + 122, T.trapped, 34, P.ink);
  const g = plot(P, o, { x: 1140 * k, y: 330 * k, w: 600 * k, h: 440 * k, xlim: [0, 11], ylim: [0, 10], xlabel: T.rounds, ylabel: T.sum, k, ticks: { x: [0, 5, 10].map(v => [v, String(v)]), y: [0, 1, 2.5, 5, 10].map(v => [v, fmt(v, v === 2.5 ? 1 : 0)]) } }), run = (f, m, col, extra) => { const n = Math.floor(m), pts = Array.from({ length: n + 1 }, (_, i) => [i, total(f, i + 1)]); if (m > n) pts.push([m, total(f, n + 1) + (m - n) * f ** (n + 1)]); const q = pts.filter(p => p[1] <= 10); add(curve(q, g.tf, col, 6, k, extra)); add(dot(g.tf(q[q.length - 1]), col, k)); return pts[pts.length - 1][1]; };
  add(g.axes, dotted([g.tf([0, 1]), g.tf([11, 1])], P.ink, k)); say(e, 1735, 758, T.alone, 28, P.ink, 'end'); const a = run(F[0], step, P.accent, ''); if (s > 3) say(e, 1735, 640, 'f = ' + fmt(F[0], 1), 38, P.accent, 'end'); let b = null; if (s > 4.6) { b = run(F[1], clamp((s - 4.6) * 2.6, 0, 11), P.main, DASH(k)); if (s > 5.6) say(e, 1350, 450, 'f = ' + fmt(F[1], 1), 38, P.main, 'end'); }
  if (s > 7.6) say(e, x, 900, T.earthIs, 34, P.accent); return { a, b, limit: 1 / (1 - F[0]), earth: 1.2 / (1 - F[0]) };
}
