// The same mathematics elsewhere: the price of a ticket. Where the slope of the income is zero, the income is largest.
import { plot, curve } from '../../../engine/plot.mjs';
import { lineAt, dot, dotted } from '../../../engine/board.mjs';
import { say, faded, match } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { TICKET, BEST, BEST_PROFIT, buyers, income, marginal, profit } from '../../../engine/physics/elsewhere.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6, 9, 12.6]; const run = (f, a, b) => Array.from({ length: 81 }, (_, i) => a + ((b - a) * i) / 80).map(p => [p, f(p)]);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, p = 1 + 3 * eio(seg(s, 4, 5.6)) + 3.5 * eio(seg(s, 6.8, 8.4)), G = (x, lim, ticks, ylabel) => plot(P, o, { x: x * k, y: 340 * k, w: 640 * k, h: 430 * k, xlim: [0, 15.5], ylim: [0, lim], xlabel: T.price, ylabel, k, ticks: { x: [0, 5, 10, 15].map(v => [v, String(v)]), y: ticks.map(v => [v, String(v)]) } }), g = G(210, 320, [0, 100, 200, 300], T.buyers), h = G(1120, 1300, [0, 500, 1000], T.income), on = seg(s, 3.8, 4.2);
  faded(e, 1 - seg(s, 0.9, 1.2), () => { const X = 480, Y = 560; add('<g transform="rotate(-8 ' + X * k + ' ' + Y * k + ')"><rect x="' + (X - 170) * k + '" y="' + (Y - 80) * k + '" width="' + 340 * k + '" height="' + 160 * k + '" rx="' + 16 * k + '" fill="' + P.extra + '" fill-opacity=".3" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/><path d="M' + (X + 95) * k + ' ' + (Y - 78) * k + 'v' + 156 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-dasharray="' + 10 * k + ' ' + 10 * k + '"/>'); say(e, X - 40, Y + 26, '? €', 78, P.ink); add('</g>'); }); match(e, { x: 545, y: 335, rows: T.match.price }, seg(s, 4.8, 5.3));
  faded(e, on, () => { const a = g.tf([0, 0]), b = g.tf([p, buyers(p)]); add('<rect x="' + a[0] + '" y="' + b[1] + '" width="' + (b[0] - a[0]) + '" height="' + (a[1] - b[1]) + '" fill="' + (P.lens || P.accent) + '" fill-opacity=".75" stroke="' + P.accent + '" stroke-width="' + 3 * k + '"/>'); if (p > 3.4) say(e, (a[0] + b[0]) / 2 / k, (a[1] + b[1]) / 2 / k + 12, fmt(income(p), 0) + ' €', 38, P.accent); });
  add(g.axes, h.axes); TICKET.survey.forEach((q, i) => faded(e, seg(s, 1.2 + 0.2 * i, 1.4 + 0.2 * i), () => add(dot(g.tf(q), P.ink, k, 12)))); faded(e, seg(s, 2.6, 3), () => { add(curve([[0, TICKET.all], [15, 0]], g.tf, dark(P.extra), 5, k)); say(e, g.tf([10.4, 0])[0] / k, 600, T.line, 32, dark(P.extra), 'start'); });
  faded(e, on, () => { if (p > 1.01) add(curve(run(income, 0, s > 8.4 ? 15 : p), h.tf, P.accent, 6, k)); const q = [p, income(p)]; add(lineAt(h.tf, q, marginal(p), { xlim: [Math.max(0, p - 3), p + 3], ylim: [0, 1300], color: P.main, k, width: 5 }), dot(h.tf(q), P.main, k, 14)); add(dotted([h.tf([p, 0]), h.tf(q)], P.ink, k, 3)); say(e, 1440, 915, T.slopeNow + ' ' + fmt(marginal(p), 0) + ' €/€', 38, P.main); });
  faded(e, seg(s, 8.5, 8.9), () => say(e, 530, 915, fmt(BEST, 1) + '0' + ' € × ' + buyers(BEST) + ' = ' + income(BEST) + ' €', 40, P.accent)); const u = seg(s, 9.8, 11); if (u > 0) { add(curve(run(profit, TICKET.cost, TICKET.cost + (15 - TICKET.cost) * u), h.tf, dark(P.extra), 5, k, 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"')); faded(e, seg(s, 11, 11.4), () => { const q = h.tf([BEST_PROFIT, profit(BEST_PROFIT)]); add(dot(q, dark(P.extra), k, 13)); say(e, q[0] / k + 10, q[1] / k + 90, T.profit, 32, dark(P.extra)); }); } return { p, slope: marginal(p), best: income(BEST), at: BEST, profitAt: BEST_PROFIT };
}
