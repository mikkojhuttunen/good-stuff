// Clip `shapes`: the same pitch with three different harmonic recipes: sawtooth, square, triangle. Each row: the wave (moving) and its harmonics.
import { plot } from '../../../engine/plot.mjs';
import { trace } from '../../../engine/trace.mjs';
import { harmonicAmps, toneAt } from '../../../engine/physics/music.mjs';

export const keys = [0.0, 0.714, 1.429, 2.143];
export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const ROWS = ['sawtooth', 'square', 'triangle'], N = 12;

export function draw(e) {
  const { o, P, k, T, t, s, add, W } = e, cols = [P.main, P.accent, P.extra];
  ROWS.forEach((kind, r) => {
    const amps = harmonicAmps(kind, N), y0 = 300 + r * 216, col = cols[r], shift = 0.35 * Math.max(0, s);
    const w = plot(P, o, { x: 140 * k, y: y0 * k, w: 760 * k, h: 150 * k, xlim: [0, 2], ylim: [-2, 2], k, ticks: null });
    const sp = plot(P, o, { x: 1120 * k, y: y0 * k, w: 640 * k, h: 150 * k, xlim: [0.4, N + 0.6], ylim: [0, 1.1], k, ticks: r === 2 ? { x: [[1, '1'], [3, '3'], [5, '5'], [7, '7'], [9, '9'], [11, '11']] } : null, xlabel: r === 2 ? T.harmAxis : '' });
    add(w.axes, sp.axes, trace(o, P, Array.from({ length: 201 }, (_, i) => { const u = (i / 200) * 2; return w.tf([u, toneAt(amps, u + shift, N)]); }), { color: col, width: 5, k, seed: 'w' + kind, t }));
    for (let m = 1; m <= N; m++) { if (!amps[m]) continue; const [x0, yb] = sp.tf([m - 0.3, 0]), [x1, yt] = sp.tf([m + 0.3, amps[m]]); add('<rect x="' + x0.toFixed(1) + '" y="' + yt.toFixed(1) + '" width="' + (x1 - x0).toFixed(1) + '" height="' + (yb - yt).toFixed(1) + '" fill="' + col + '" fill-opacity=".85"/>'); }
    W(140, y0 - 16, T[kind], 32, col);
  });
  W(1120, 270, T.spectrum, 32, P.ink);
  return {};
}
