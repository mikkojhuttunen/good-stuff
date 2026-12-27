// An iron bar gets hotter: it always radiates, and at about 500 °C the edge of its light reaches what the eye can see.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { rod, rainbow } from '../../../engine/radiator.mjs';
import { spectral, total, visible, ZERO } from '../../../engine/physics/thermal.mjs';
import { BAR, lg, step, range } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.4, 8, 11.4]; const WHEN = [[3, 4.6], [5.8, 7.2], [8.4, 10]];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, c = step(s, BAR, WHEN), Tk = c + ZERO, u = seg(s, 0.8, 1.8), W = total(Tk), n = W < 1000 ? fmt(W, 0) + ' W' : fmt(W / 1000, 0) + ' kW'; add('<rect x="' + 150 * k + '" y="' + 260 * k + '" width="' + 780 * k + '" height="' + 340 * k + '" rx="' + 16 * k + '" fill="#141a24"/>'); rod(e, { x: 540, y: 480, w: 600, h: 90, T: Tk, base: '#46505e', edge: '#8a94a3' }); say(e, 540, 345, fmt(c, 0) + ' °C', 60, '#ffffff');
  faded(e, u, () => { say(e, 200, 680, T.radiates, 38, P.ink, 'start'); say(e, 940, 680, n, 48, P.main, 'end'); say(e, 200, 760, T.seen, 38, P.ink, 'start'); const v = 100 * visible(Tk); say(e, 940, 760, v < 1e-9 ? T.none : v < 1e-3 ? '< ' + fmt(0.001, 3) + ' %' : fmt(v, 2) + ' %', 48, dark(P.extra), 'end'); });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [lg(0.3), lg(30)], ylim: [0, 6], xlabel: T.micron, ylabel: T.density, k, ticks: { x: [0.5, 1, 3, 10, 30].map(v => [lg(v), fmt(v, v < 1 ? 1 : 0)]), y: [[0, '1'], [2, '100'], [4, '10 000']] } }); rainbow(e, g.tf, { y0: 0, y1: 6, f: lg }); say(e, g.tf([lg(0.76), 0])[0] / k, 356, T.visible, 28, P.ink, 'start'); add(g.axes);
  const draw1 = (Tq, col, w, share = 1, dash = '') => { const pts = range(lg(0.3), lg(30), 200).slice().reverse().map(x => [x, lg(spectral(10 ** x, Tq))]).filter(q => q[1] > 0).filter((_, i, a) => i <= a.length * share); if (pts.length > 1) add(curve(pts, g.tf, col, w, k, dash ? 'stroke-dasharray="' + 12 * k + ' ' + 9 * k + '"' : '')); }; BAR.forEach((b, i) => { if (i < 3 && s > WHEN[i][1]) draw1(b + ZERO, P.ink, 3, 1, 1); }); if (u > 0) draw1(Tk, P.main, 7, u); return { T: Tk, W, visible: visible(Tk), red: spectral(0.7, Tk) };
}
