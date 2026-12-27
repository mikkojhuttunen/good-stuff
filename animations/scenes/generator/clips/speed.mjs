// Twice the speed: the flux reaches the same value, the voltage doubles and so does the frequency.
import { steady, NBS, W } from '../setup.mjs';
import { machine, pair, trace, say, DASH } from '../draw.mjs';

export const spec = { dur: 9.5, t0: 0.5, slow: 1 };
const END = 8, A = t => steady(t, W), B = t => steady(t, 2 * W); export const keys = [0, 0.5, 1, 4, END];

export function draw(e) {
  const { o, P, k, T, s, add, W: put, fmt, clamp } = e, t = clamp(s, 0, END), top = NBS * W;
  const g = pair(e, { end: END, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [-0.62, 0.62], ticks: [-0.5, 0, 0.5], label: T.flux }, low: { lim: [-1.8, 1.8], ticks: [-1.6, -0.8, 0, 0.8, 1.6], label: T.volt } });
  [[A, 380, 0.25, P.accent, '', 1], [B, 770, 0.5, P.main, DASH(k), 2]].forEach(([f, y, hz, c, extra, n]) => { const m = f(t); add(machine(e, { x: 600, y, z: 0.72, m, flow: m.u / (n * top) })); put(120, y + 10, T.turns[n - 1], 34, c); say(e, 600, y + 165, T.peak + ' ' + (t >= 1 / n - 1e-9 ? fmt(n * top, 2) + ' V' : '?') + ', ' + T.freq + ' ' + (t >= 4 / n - 1e-9 ? fmt(hz, 2) + ' Hz' : '?'), 32, c); trace(e, g.f.tf, q => f(q).flux, t, c, { extra }); trace(e, g.v.tf, q => f(q).u, t, c, { extra }); });
  return { slow: A(t).u, fast: B(t).u, peaks: [top, 2 * top] };
}
