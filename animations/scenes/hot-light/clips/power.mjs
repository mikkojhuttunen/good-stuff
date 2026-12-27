// The fourth power: twice the temperature, sixteen times the radiation.
import { say, faded, rich } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { total } from '../../../engine/physics/thermal.mjs';
import { SUN, lg } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.2, 7.8, 11.2]; const ST = [300, 600, 1200], C = 26;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 1 ? 0 : s < 3.6 ? 1 : s < 6.2 ? 2 : 3, side = [1, 1, 4, 16][n], X = 540 - (side * C) / 2, Y = 550 - (side * C) / 2, in4 = i => Math.abs(i - (side - 1) / 2) < 2; let d = ''; for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) d += '<rect x="' + (X + i * C + 1) * k + '" y="' + (Y + j * C + 1) * k + '" width="' + (C - 2) * k + '" height="' + (C - 2) * k + '" fill="' + P.extra + '" fill-opacity="' + (in4(i) && in4(j) ? 0.95 : 0.6) + '"/>'; add(d); const names = ['300 K', '600 K', '1200 K'], W = total(ST[Math.max(0, n - 1)]);
  say(e, 540, 815, names[Math.max(0, n - 1)] + ':  ' + (n ? (W < 1000 ? fmt(W, 0) + ' W' : fmt(W / 1000, n > 2 ? 0 : 1) + ' kW') : '?'), 46, P.ink); say(e, 540, 875, T.square, 32, P.ink); if (n > 1) say(e, 540 + (side * C) / 2 + 28, 566, '× ' + side * side, 52, P.main, 'start');
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [lg(200), lg(8000)], ylim: [2, 8.3], xlabel: T.temp, ylabel: T.perArea, k, ticks: { x: [300, 600, 1200, 5772].map(v => [lg(v), String(v)]), y: [[3, '1 kW'], [5, '100 kW'], [7, '10 MW']] } }); add(g.axes); const u = seg(s, 8.4, 9.6); if (u > 0) add(curve([[lg(230), lg(total(230))], [lg(230) + u * (lg(7500) - lg(230)), lg(total(230)) + 4 * u * (lg(7500) - lg(230))]], g.tf, P.main, 5, k)); ST.forEach((v, i) => { if (n > i) add(dot(g.tf([lg(v), lg(total(v))]), P.main, k, 15)); }); faded(e, seg(s, 9, 9.4), () => { const a = g.tf([lg(600), lg(total(600))]), b = g.tf([lg(1200), lg(total(1200))]); add(dotted([a, [b[0], a[1]], b], P.ink, k, 5)); say(e, (a[0] + b[0]) / 2 / k, a[1] / k + 36, '× 2', 32, P.ink); say(e, b[0] / k + 14, (a[1] + b[1]) / 2 / k + 12, '× 16', 32, P.ink, 'start'); }); faded(e, seg(s, 9.4, 9.8), () => { add(dot(g.tf([lg(SUN), lg(total(SUN))]), P.extra, k, 17)); say(e, 1645, 385, T.sun + ' ' + fmt(total(SUN) / 1e6, 0) + ' MW', 34, dark(P.extra), 'end'); rich(e, 1465, 915, ['P / A = σT', ['4']], 48, P.main); }); return { W: ST.map(total), sun: total(SUN), side };
}
