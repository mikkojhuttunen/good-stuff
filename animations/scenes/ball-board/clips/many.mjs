// One ball is a surprise, ten thousand are not.
import { say, faded, broken } from '../../../engine/pair.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { pegs, ball, bins, bars, place } from '../../../engine/ballboard.mjs';
import { binomial, fall, fallen, count, rng } from '../../../engine/physics/chance.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
const G = { x: 560, y: 300, n: 10, dx: 74, dy: 46 }, ALL = fallen(10, 10000, 24), STOPS = [[1, 1], [10, 3.4], [100, 6], [1000, 8.6], [10000, 11]], R = rng(7), PATHS = Array.from({ length: 90 }, () => fall(10, R)), GAP = 0.16, SPEED = 6; export const keys = [0.4, 2.8, 8, 10.6, 12.9];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, i = STOPS.reduce((m, q, j) => (s >= q[1] + 1.2 ? j : m), -1), n = i < 0 ? 0 : STOPS[i][0], c = count(ALL.slice(0, n), 11), share = c.map(v => (n ? (100 * v) / n : 0)); pegs(e, { ...G, r: 7 }); bins(e, { x: G.x, y: 880, n: 10, dx: G.dx, h: 90 });
  const live = s < 2.6 ? 1 : 200; for (let b = 0; b < Math.min(live, PATHS.length); b++) { const t0 = b ? 2.6 + b * GAP : 0.6, t = Math.min((s - t0) * SPEED, b ? 99 : G.n + 2.1); if (t < (b ? -0.6 : -9) || (b ? t > G.n + 1.6 : s > 4.6)) continue; const p = place(G, b ? PATHS[b] : Array.from({ length: 10 }, (_, j) => (j < ALL[0] ? 1 : 0)), Math.max(b ? -0.6 : 0, t)); if (p[1] < 870) ball(e, p, 13, b % 3 ? P.main : P.extra); }
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [-0.6, 10.6], ylim: [0, 45], xlabel: T.bin, ylabel: T.balls, k, ticks: { x: [0, 2, 4, 6, 8, 10].map(v => [v, String(v)]), y: [0, 20, 40].map(v => [v, String(v)]) } }); if (n) bars(e, g.tf, share.map((v, j) => [j, Math.min(45, v)])); add(g.axes); if (n === 1) { const p = g.tf([ALL[0], 0])[0] / k; broken(e, p, 372); say(e, p + 34, 362, '100 %', 34, P.accent, 'start'); } if (s > 3.4) faded(e, seg(s, 3.4, 3.8), () => { for (let j = 0; j <= 10; j++) add(dot(g.tf([j, 100 * binomial(10, j)]), P.main, k, 10)); say(e, 1760, 420, T.expected, 32, P.main, 'end'); }); say(e, 1760, 365, (n ? String(n).replace(/(\d\d)(\d{3})$/, '$1 $2') : '0') + ' ' + (n === 1 ? T.one : T.more), 44, P.accent, 'end'); return { n, gap: Math.max(...share.map((v, j) => Math.abs(v - 100 * binomial(10, j)))), middle: 100 * binomial(10, 5) };
}
