// Clip `build`: a sawtooth tone built one harmonic at a time. Left: the harmonics as bars; right: the sum of the harmonics so far
// (red), the newest harmonic (orange) and the full sum (grey). Physics: engine/physics/music.mjs (harmonicAmps, toneAt).
import { plot } from '../../../engine/plot.mjs';
import { trace } from '../../../engine/trace.mjs';
import { harmonicAmps, toneAt } from '../../../engine/physics/music.mjs';

export const keys = [0.7, 2.2, 5.2, 11.2];
export const spec = { dur: 15, t0: 0.8, slow: 1 };
export const N = 8, STEP = 1.5;

export function draw(e) {
  const { o, P, k, T, t, s, add, W, clamp } = e, amps = harmonicAmps('sawtooth', N);
  const n = clamp(Math.floor(s / STEP) + 1, 1, N), grow = clamp((s - (n - 1) * STEP) / 0.6, 0, 1);   // the newest harmonic fades in
  const ticks = { x: Array.from({ length: N }, (_, i) => [i + 1, String(i + 1)]), y: [[0, '0'], [1, '1']] };
  const a = plot(P, o, { x: 140 * k, y: 330 * k, w: 640 * k, h: 400 * k, xlim: [0.4, N + 0.6], ylim: [0, 1.1], xlabel: T.harmAxis, ylabel: T.spectrum, k, ticks });
  add(a.axes);
  for (let m = 1; m <= N; m++) {
    const on = m < n ? 1 : m === n ? grow : 0, [x0, y0] = a.tf([m - 0.28, 0]), [x1, y1] = a.tf([m + 0.28, amps[m]]);
    add('<rect x="' + x0.toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + (x1 - x0).toFixed(1) + '" height="' + (y0 - y1).toFixed(1) + '" fill="' + (m === n ? P.extra : P.accent) + '" fill-opacity="' + (0.88 * on).toFixed(2) + '"/>');
  }
  const b = plot(P, o, { x: 1000 * k, y: 330 * k, w: 780 * k, h: 400 * k, xlim: [0, 2], ylim: [-2.2, 2.2], xlabel: T.timeAxis + ' × 2', ylabel: T.wave, k, ticks: { x: [[0, '0'], [1, '1'], [2, '2']] } });
  add(b.axes);
  const pts = (f) => Array.from({ length: 241 }, (_, i) => { const u = (i / 240) * 2; return b.tf([u, f(u)]); });
  const full = (u) => toneAt(amps, u, N), part = (u) => toneAt(amps, u, n - 1) + grow * amps[n] * Math.sin(2 * Math.PI * n * u);
  add(trace({ ...o, line: 'plain' }, P, pts(full), { color: P.ink, width: 3, k, seed: 'full', op: 0.25 }),
    trace(o, P, pts((u) => grow * amps[n] * Math.sin(2 * Math.PI * n * u)), { color: P.extra, width: 3.5, k, seed: 'new' + n, t }),
    trace(o, P, pts(part), { color: P.main, width: 5, k, seed: 'sum', t }));
  W(1000, 255, T.harmonic(n), 40, P.extra);
  W(140, 255, T.count(n), 40, P.accent);
  W(1400, 880, T.target, 28, P.ink);
  W(140, 880, T.note, 32, P.ink);
  return { n, grow };
}
