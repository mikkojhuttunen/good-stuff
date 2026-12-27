// 50 Hz as a balance: more consumption than production, and the frequency falls until the reserves answer.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { grid } from '../setup.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
const MAP = [[0, 0], [0.8, 30], [3, 40], [5, 210], [7.4, 220], [11, 400]]; export const keys = [0, 1.06, 4.6, 5.26, 11];   // clip time to grid time: slow right after each change
const real = s => { for (let i = 1; i < MAP.length; i++) if (s <= MAP[i][0]) return MAP[i - 1][1] + ((MAP[i][1] - MAP[i - 1][1]) * (s - MAP[i - 1][0])) / (MAP[i][0] - MAP[i - 1][0]); return 400; };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, b = grid(), t = real(Math.max(0, s)), q = b.at(t), load = b.load(t), made = q.fast + q.slow, tilt = Math.max(-0.2, Math.min(0.2, (load - made) / 1100)), C = [500, 400], L = 270, arm = d => [C[0] + d * L * Math.cos(tilt), C[1] + d * L * Math.sin(tilt)];
  add(path(P, [[C[0], C[1]], [C[0], 780]], { k, width: 12 }), path(P, [[400, 780], [600, 780]], { k, width: 12 }), path(P, [arm(-1), arm(1)], { k, width: 12 })); [[-1, T.made, made, P.accent], [1, T.used, load, P.main]].forEach(([d, n, v, c]) => { const [x, y] = arm(d), h = 110 + v / 5; add(path(P, [[x, y], [x - 80, y + 190]], { k, width: 4 }), path(P, [[x, y], [x + 80, y + 190]], { k, width: 4 }), path(P, [[x - 100, y + 190], [x + 100, y + 190]], { k, width: 9 }), '<rect x="' + ((x - 60) * k).toFixed(1) + '" y="' + ((y + 186 - h) * k).toFixed(1) + '" width="' + 120 * k + '" height="' + (h * k).toFixed(1) + '" fill="' + c + '" fill-opacity=".8"/>'); say(e, x, y + 235, n, 32, c); say(e, x, y + 275, (v >= 0.5 ? '+' : v <= -0.5 ? '−' : '') + fmt(Math.abs(v), 0) + ' MW', 32, c); });
  say(e, 500, 340, fmt(q.f, 2) + ' Hz', 52, Math.abs(q.f - 50) > 0.02 ? P.main : P.ink); faded(e, seg(s, 1.5, 2.1), () => { say(e, 500, 850, T.quick + ' ' + fmt(q.fast, 0).replace('-', '−') + ' MW', 32, dark(P.extra)); say(e, 500, 895, T.calm + ' ' + fmt(q.slow, 0).replace('-', '−') + ' MW', 32, P.ink); }); say(e, 500, 945, T.change, 26, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 400 / 60], ylim: [49.87, 50.13], xlabel: T.minutes, ylabel: T.freq, k, ticks: { x: [0, 2, 4, 6].map(v => [v, String(v)]), y: [49.9, 50, 50.1].map(v => [v, fmt(v, 1)]) } }); add(g.axes); for (const v of [49.9, 50.1]) add(dotted([g.tf([0, v]), g.tf([400 / 60, v])], P.accent, k, 4)); if (t > 0) { const n = Math.max(2, Math.ceil(t * 2)); add(curve(Array.from({ length: n + 1 }, (_, i) => (t * i) / n).map(u => [u / 60, b.at(u).f]), g.tf, P.main, 6, k)); } add(dot(g.tf([t / 60, q.f]), P.main, k, 13)); say(e, 1470, 905, T.band, 30, P.accent); say(e, 1470, 945, T.model, 26, P.ink); return { t, f: q.f, load, made, low: b.low, high: b.high };
}
