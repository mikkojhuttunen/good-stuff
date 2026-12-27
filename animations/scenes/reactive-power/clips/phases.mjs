// Three phases: a third of a turn apart. The sum of the voltages is zero and the power is level.
import { hand } from '../../../engine/grid.mjs';
import { say, faded, pair } from '../../../engine/pair.mjs';
import { curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { three, threePower } from '../../../engine/physics/acpower.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.4, 10]; const DASHES = ['', '16 9', '3 10'];

export function draw(e) {
  const { o, P, k, T, s, add, dark } = e, col = [P.accent, P.main, dark(P.extra)], C = [500, 560], R = 235, ms = (Math.max(0, s) * 2.6) % 40, w = u => (2 * Math.PI * u) / 20, a = w(ms), on = [1, seg(s, 1, 1.5), seg(s, 1.6, 2.1)], g = pair(e, { end: 40, xticks: [0, 20, 40], xlabel: T.ms, top: { lim: [-1.15, 1.15], ticks: [], label: T.volts }, low: { lim: [0, 1.8], ticks: [], label: T.powers } }), row = (tf, f, c, d, l = 5) => add(curve(Array.from({ length: 121 }, (_, i) => i / 3).map(u => [u, f(w(u))]), tf, c, l, k, d ? 'stroke-dasharray="' + d.split(' ').map(v => v * k).join(' ') + '"' : ''));
  add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + R * Math.cos((j * Math.PI) / 36), C[1] + R * Math.sin((j * Math.PI) / 36)]), { k, width: 3, op: 0.35 })); for (let i = 0; i < 3; i++) faded(e, on[i], () => { const b = a - (i * 2 * Math.PI) / 3; add(hand(P, { x: C[0], y: C[1], r: R, angle: b, k, color: col[i], o, width: 11 })); say(e, C[0] + (R + 42) * Math.cos(b), C[1] - (R + 42) * Math.sin(b) + 13, 'L' + (i + 1), 36, col[i]); row(g.f.tf, x => three(x, i), col[i], DASHES[i]); faded(e, i ? seg(s, 5.4, 6) : 1, () => row(g.v.tf, x => three(x, i) ** 2, col[i], DASHES[i], 4)); add(dot(g.f.tf([ms, three(a, i)]), col[i], k, 10)); });
  faded(e, seg(s, 3.2, 3.8), () => { say(e, 330, 925, 'u₁ + u₂ + u₃ = 0', 40, P.ink); say(e, 720, 925, 'i₁ + i₂ + i₃ = 0', 40, P.ink); }); faded(e, seg(s, 8, 8.6), () => { row(g.v.tf, threePower, P.ink, '', 7); say(e, 1740, 672, T.sum, 30, P.ink, 'end'); }); return { zero: [0, 1, 2].reduce((q, i) => q + three(a, i), 0), power: threePower(a) };
}
