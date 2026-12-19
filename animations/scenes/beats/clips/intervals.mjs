// Clip `intervals`: the twelve intervals of the piano scale against pure (just) ratios. One bar per interval, revealed one by one;
// the bar is the equal-tempered interval minus the pure one in cents. Physics: engine/physics/music.mjs (JUST, centsError, tuningBeat).
import { plot } from '../../../engine/plot.mjs';
import { JUST, centsError, cents, tuningBeat } from '../../../engine/physics/music.mjs';

export const keys = [0.2, 3.2, 6.2, 11.2];
export const spec = { dur: 16, t0: 0.8, slow: 1 };
export const STEP = 1.0, F0 = 220;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, clamp } = e, IV = JUST.slice(1), shown = clamp(Math.floor(s / STEP) + 1, 0, IV.length), cur = s < 0 ? -1 : Math.min(IV.length - 1, Math.floor(s / STEP));
  const pl = plot(P, o, { x: 200 * k, y: 340 * k, w: 1500 * k, h: 500 * k, xlim: [0.4, 12.6], ylim: [-20, 20], ylabel: T.centsAxis, k, ticks: { y: [[-15, '−15'], [-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10'], [15, '15']] } });
  add(pl.axes);
  const [zx, zy] = pl.tf([0.4, 0]); add('<path d="M' + zx.toFixed(1) + ' ' + zy.toFixed(1) + ' H' + pl.tf([12.6, 0])[0].toFixed(1) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + (3 * k).toFixed(1) + '" stroke-linecap="round"/>');
  IV.forEach((iv, i) => {
    if (i >= shown) return;
    const err = centsError(iv), [x0, y0] = pl.tf([i + 1 - 0.32, 0]), [x1, y1] = pl.tf([i + 1 + 0.32, err]), col = i === cur ? P.extra : err >= 0 ? P.main : P.accent;
    add('<rect x="' + x0.toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + (x1 - x0).toFixed(1) + '" height="' + Math.abs(y1 - y0).toFixed(1) + '" fill="' + col + '" fill-opacity=".88"/>');
    W(pl.tf([i + 1, 0])[0] / k - 7.5 * iv.short.length, 900, iv.short, 30, i === cur ? P.extra : P.ink);
  });
  if (cur >= 0) { const iv = IV[cur]; W(200, 255, T.pick(iv.name, iv.num, iv.den, fmt(cents(iv.num / iv.den), 1), fmt(100 * iv.semitones, 0), fmt(tuningBeat(iv, F0), 1)), 30, P.extra); }
  if (!Number.isInteger(o.key)) W(200, 980, T.hint, 30, P.ink);
  return { shown, cur };
}
