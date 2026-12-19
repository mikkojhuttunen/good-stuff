// Clip `beat`: two tones of nearly equal frequency, drawn slowed down, and their sum with its envelope. The sum is drawn as time runs.
// Physics: engine/physics/music.mjs (twoTones, beatFrequency). Drawing: plot, trace.
import { plot } from '../../../engine/plot.mjs';
import { trace } from '../../../engine/trace.mjs';
import { twoTones, beatFrequency } from '../../../engine/physics/music.mjs';

export const F1 = 10, F2 = 11, WIN = 4;
export const keys = [0.1, 0.5, 1.0, 4.0];
export const spec = { dur: 13, t0: 0.8, slow: 0.4 };

export function draw(e) {
  const { o, P, k, T, t, s, add, W, fmt, clamp } = e, u = clamp(s, 0, WIN), N = 400;
  const row = (y, h, ylim, label) => plot(P, o, { x: 160 * k, y: y * k, w: 1600 * k, h: h * k, xlim: [0, WIN], ylim, k, ticks: label ? { x: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']] } : null, xlabel: label ? T.timeAxis : '' });
  const A = row(380, 100, [-1.3, 1.3]), B = row(550, 100, [-1.3, 1.3]), C = row(740, 145, [-2.3, 2.3], true);
  const line = (pl, f, seed, color, w = 4, op = 1) => trace(o, P, Array.from({ length: Math.round(N * u / WIN) + 1 }, (_, i) => { const x = (i / N) * WIN; return pl.tf([x, f(x)]); }), { color, width: w, k, seed, op, t });
  add(A.axes, B.axes, C.axes, line(A, (x) => twoTones(F1, F2, x).a, 'a', P.accent), line(B, (x) => twoTones(F1, F2, x).b, 'b', P.extra));
  const env = (sg) => Array.from({ length: 241 }, (_, i) => { const x = (i / 240) * WIN; return C.tf([x, sg * Math.abs(twoTones(F1, F2, x).envelope)]); });
  add(trace({ ...o, line: 'plain' }, P, env(1), { color: P.ink, width: 3, k, seed: 'e1', op: 0.35 }), trace({ ...o, line: 'plain' }, P, env(-1), { color: P.ink, width: 3, k, seed: 'e2', op: 0.35 }));
  add(line(C, (x) => twoTones(F1, F2, x).y, 'sum', P.main, 5));
  if (s > 0 && s < WIN) { const [px, py] = C.tf([u, 0]); add('<path d="M' + px.toFixed(1) + ' ' + (C.box[1] - 20 * k).toFixed(1) + ' V' + (C.box[1] + C.box[3]).toFixed(1) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + (2 * k).toFixed(1) + '" stroke-dasharray="' + (2 * k) + ' ' + (6 * k) + '"/>'); }
  W(160, 360, T.tone1(F1), 32, P.accent); W(160, 530, T.tone2(F2), 32, P.extra); W(160, 720, T.sum, 32, P.main);
  W(160, 250, T.formula, 36, P.ink); W(1000, 250, T.beatRate(beatFrequency(F1, F2)), 36, P.main); if (!Number.isInteger(o.key)) W(160, 295, T.slowed, 28, P.ink);
  return { u, f: beatFrequency(F1, F2) };
}
