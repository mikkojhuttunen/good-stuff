// Why not all of it? If the air stopped, no new air would come through.
import { tube, drift } from '../../../engine/plants.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { betz, V150 } from '../../../engine/physics/turbines.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.6, 10]; const out = s => 0.95 - 0.45 * eio(seg(s, 0.8, 2.2)) - 0.4 * eio(seg(s, 3, 4.6)) + (1 / 3 - 0.1) * eio(seg(s, 5.6, 7)), X = 520, HALF = 380, U = 130;   // out: speed behind the rotor as a share of the wind; U: px per second of the free wind

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, x = out(s), a = (1 + x) / 2, R = 98, w = u => { const q = (u - X) / HALF, z = 1 / (1 + Math.exp(-5 * q)); return 1 + (x - 1) * z; }, rad = u => Math.min(235, R * Math.sqrt(a / w(u))), Y = 575, n = 200, xs = [], ts = [0]; for (let i = 0; i <= n; i++) xs.push(X - HALF + (2 * HALF * i) / n); for (let i = 1; i <= n; i++) ts.push(ts[i - 1] + (xs[i] - xs[i - 1]) / (U * w((xs[i] + xs[i - 1]) / 2))); const L = ts[n], place = c => { const t = (((c + Math.max(0, s) / 6) % 1) * L), j = Math.max(1, ts.findIndex(v => v >= t)); return xs[j - 1] + ((xs[j] - xs[j - 1]) * (t - ts[j - 1])) / (ts[j] - ts[j - 1]); };
  add(tube(P, { x: X, y: Y, k, rad, w: HALF }), drift(P, { place, y: Y, rad, k, n: 80 }), path(P, [[X, Y - R], [X, Y + R]], { k, color: P.main, width: 14 })); say(e, X, Y - R - 24, T.rotor, 30, P.main); say(e, 220, 340, T.before + ' 100 %', 32, P.accent); say(e, 830, 300, T.after + ' ' + fmt(100 * x, 0) + ' %', 32, P.accent); say(e, 500, 925, T.through + ': ' + fmt(100 * a, 0) + ' %', 32, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 100], ylim: [0, 70], xlabel: T.afterX, ylabel: T.share, k, ticks: { x: [0, 33, 100].map(q => [q, String(q)]), y: [20, 40, 59].map(q => [q, String(q)]) } }); add(g.axes, curve(Array.from({ length: 81 }, (_, i) => [1.25 * i, 100 * betz(i / 80)]), g.tf, P.accent, 5, k)); if (s > 5.4) add(dotted([g.tf([33.3, 0]), g.tf([33.3, 59.26]), g.tf([0, 59.26])], P.ink, k, 3)); add(dot(g.tf([100 * x, 100 * betz(x)]), P.main, k, 14)); say(e, 1460, 925, T.taken + ' ' + fmt(100 * betz(x), 0) + ' %', 42, P.main); faded(e, seg(s, 8.4, 9), () => { const y = g.tf([0, 100 * V150.cp])[1]; add(dotted([[g.tf([0, 0])[0], y], [g.tf([100, 0])[0], y]], dark(P.extra), k, 5)); say(e, 1195, y / k + 36, T.real, 28, dark(P.extra), 'start'); }); return { x, share: betz(x), a };
}
