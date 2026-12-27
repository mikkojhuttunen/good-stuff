// Two kinds of light: the Sun shines short waves, the Earth long ones, with hardly any overlap.
import { plot, curve } from '../../../engine/plot.mjs';
import { say, faded, DASH, minus } from '../../../engine/pair.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { planck, wien, share } from '../../../engine/physics/climate.mjs';
import { TS } from '../setup.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 1.8, 3.6, 5.8, 8]; const SUN = 5772, lg = Math.log10, W = [wien(SUN), wien(TS)], CROSS = [share(SUN, 4, 100), share(TS, 0.5, 4)];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 1500 * k, h: 430 * k, xlim: [lg(0.2), lg(60)], ylim: [0, 1.25], xlabel: T.micron, ylabel: '', k, ticks: { x: [0.2, 0.5, 1, 2, 5, 10, 20, 50].map(v => [lg(v), minus(o, v)]), y: [] } }), f = (Tk, i) => l => planck(l, Tk) / planck(W[i], Tk), pts = (Tk, i, n) => Array.from({ length: 161 }, (_, j) => lg(0.2) + ((lg(60) - lg(0.2)) * j * n) / 160).map(u => [u, f(Tk, i)(10 ** u)]);
  const box = (a, b, c, op) => { const [x0, y0] = g.tf([lg(a), 1.25]), [x1, y1] = g.tf([lg(b), 0]); add('<rect x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(x1 - x0) + '" height="' + r1(y1 - y0) + '" fill="' + c + '" fill-opacity="' + op + '"/>'); }, X = l => g.tf([lg(l), 0])[0] / k;
  box(0.38, 0.75, P.extra, 0.18); say(e, X(0.53), 310, T.visible, 28, dark(P.extra)); faded(e, seg(s, 4.8, 5.4), () => { box(13, 17, P.accent, 0.28); say(e, X(14.9), 310, 'CO₂', 30, P.accent); box(5.5, 7.5, P.accent, 0.16); box(18, 60, P.accent, 0.16); say(e, X(6.4), 310, 'H₂O', 30, P.accent); say(e, X(33), 310, 'H₂O', 30, P.accent); }); add(g.axes); say(e, 200, 256, T.bright, 28, P.ink, 'start');
  add(curve(pts(SUN, 0, 1), g.tf, P.extra, 6, k, DASH(k))); say(e, X(1.05), 480, T.sun + ', 5500 °C', 36, dark(P.extra), 'start'); const n = seg(s, 0.8, 1.6); if (n > 0) add(curve(pts(TS, 1, n), g.tf, P.main, 6, k)); if (n >= 1) say(e, X(19), 480, T.earth + ', 15 °C', 36, P.main, 'start');
  if (s > 2.8) { say(e, X(W[0]), 392, fmt(W[0], 1) + ' µm', 34, P.ink); say(e, X(W[1]), 392, fmt(W[1], 0) + ' µm', 34, P.ink); } return { peaks: W, cross: CROSS };
}
