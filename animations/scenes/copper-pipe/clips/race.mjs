// A brass plug and a magnet of the same size fall through a copper pipe of 50 cm.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { SET, freeTime, fallTime, drop } from '../../../engine/physics/eddy.mjs';
import { pipe, falling, plug } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 7.4, 11.6, 12.8]; const Y0 = 372, Y1 = 812, X = [330, 760], Q = { ...SET, sigma: 0 }, A = freeTime(SET.h), B = fallTime(), HALF = 37, SPAN = Y1 - Y0;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, ta = A * seg(s, 1.2, 2.9), tb = Math.max(0, Math.min(B, s - 4.2)), ya = Y0 - 30 + ((SPAN + 60) * drop(ta, Q)) / SET.h, yb = Y0 - 30 + ((SPAN + 60) * drop(tb)) / SET.h; X.forEach((x, i) => { pipe(e, { x, y0: Y0, y1: Y1, r: 48, w: 14 }); if (i) falling(e, x, Math.min(yb, Y1 + 30), 2 * HALF, 74); else plug(e, x, Math.min(ya, Y1 + 30), 2 * HALF, 74); say(e, x, 262, T.what[i], 32, P.ink); say(e, x, 946, fmt(i ? tb : ta, i ? 1 : 2) + ' s', 46, i ? P.main : dark(P.extra)); });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 7.4], ylim: [0, 54], xlabel: T.time, ylabel: T.height, k, ticks: { x: [0, 1, 2, 3, 4, 5, 6, 7].map(v => [v, String(v)]), y: [0, 25, 50].map(v => [v, String(v)]) } }), run = (t, q) => Array.from({ length: 61 }, (_, i) => (t * i) / 60).map(u => [u, 100 * Math.max(0, SET.h - drop(u, q))]); add(g.axes); if (ta > 0) add(curve(run(ta, Q), g.tf, dark(P.extra), 6, k, 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"')); if (tb > 0) add(curve(run(tb, SET), g.tf, P.main, 6, k), dot(g.tf([tb, 100 * Math.max(0, SET.h - drop(tb))]), P.main, k, 13)); faded(e, seg(s, 11.1, 11.5), () => say(e, 1480, 915, T.times[0] + ' ' + Math.round(B / A) + ' ' + T.times[1], 42, P.main)); faded(e, seg(s, 12, 12.4), () => { say(e, 1220 + 200, 400, T.steady, 32, P.main, 'start'); }); return { A, B, ratio: B / A, ta, tb };
}
