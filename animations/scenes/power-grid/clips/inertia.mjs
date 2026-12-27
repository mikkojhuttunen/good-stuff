// The largest unit trips: the rotating masses of the whole Nordic system give their energy while the reserves wake up.
import { wheel, plant } from '../../../engine/grid.mjs';
import { curve, plot } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { FINLAND as F, run } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
const RATE = 3, ON = 1; export const keys = [0, 1.5, 2.2, 3.15, 10];   // seconds shown in one second; the trip at 1 s
export const freq = (e, end = 24, lim = [48.9, 50.1]) => { const { o, P, k, T, add } = e, g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, end], ylim: lim, xlabel: T.seconds, ylabel: T.freqY, k, ticks: { x: [0, 10, 20].map(u => [u, String(u)]), y: [49, 49.5, 50].map(u => [u, e.fmt(u, 1)]) } }); add(g.axes, dotted([g.tf([0, 49]), g.tf([end, 49])], P.ink, k, 4)); say(e, 1750, g.tf([0, 49])[1] / k - 14, T.floor, 26, P.ink, 'end'); return g; };
export const trail = (e, g, q, t, color, dash = '') => { const n = Math.max(1, Math.ceil(t * 8)); if (t > 0) e.add(curve(Array.from({ length: n + 1 }, (_, i) => (t * i) / n).map(u => [u, q.at(u).f]), g.tf, color, 6, e.k, dash ? 'stroke-dasharray="' + dash.split(' ').map(v => v * e.k).join(' ') + '"' : '')); e.add(dot(g.tf([t, q.at(t).f]), color, e.k)); };

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, t = Math.max(0, Math.min(24, (s - ON) * RATE)), A = run(F.energy[1]), B = run(F.energy[0]); add(plant(P, { x: 530, y: 440, k, z: 0.95 })); if (s > ON) add(path(P, [[400, 270], [660, 430]], { k, color: P.main, width: 12 }), path(P, [[660, 270], [400, 430]], { k, color: P.main, width: 12 })); say(e, 720, 380, s > ON ? T.ol3 : 'Olkiluoto 3', 30, s > ON ? P.main : P.ink, 'start'); if (s > ON) say(e, 720, 422, '−1 300 MW', 34, P.main, 'start');
  [[300, F.energy[1], 0.95, P.accent, A], [760, F.energy[0], 0.35, P.main, B]].forEach(([x, E, h, c, q]) => { add(wheel(P, { x, y: 660, r: 145, k, angle: -Math.max(0, s) * 1.3, color: c, heavy: h })); say(e, x, 855, E + ' GWs', 36, c); say(e, x, 900, h > 0.5 ? T.much : T.little, 28, P.ink); say(e, x, 950, fmt(q.at(t).f, 2) + ' Hz', 40, c); });
  const g = freq(e); trail(e, g, A, t, P.accent, '14 9'); trail(e, g, B, t, P.main); say(e, 1180, 905, T.unit, 28, P.ink, 'start'); say(e, 1180, 945, T.model, 26, P.ink, 'start'); return { t, a: A.low, b: B.low, slopes: [A.slope, B.slope], now: [A.at(t).f, B.at(t).f] };
}
