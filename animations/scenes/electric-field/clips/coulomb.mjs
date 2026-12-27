// Two charges: at twice the distance the force is a quarter. Opposite signs pull with the same size of force.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { charge, force } from '../../../engine/charges.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { F } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 6.6, 9.2]; const PX = 21, X0 = 330, Y = 430;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, r = 10 + 10 * eio(seg(s, 0.8, 2.4)) + 10 * eio(seg(s, 3.2, 4.8)) - 10 * eio(seg(s, 5.4, 6.4)), sg = s < 6.9 ? 1 : -1, f = F(r), x2 = X0 + r * PX, L = 85 * f, seen = s < 5.4 ? r : 30;
  add(dotted([[X0 * k, (Y + 95) * k], [x2 * k, (Y + 95) * k]], P.ink, k)); say(e, (X0 + x2) / 2, Y + 145, fmt(r, 0) + ' cm', 40, P.ink);
  add(force(P, o, { x: X0 * k, y: Y * k, dx: -sg * L * k, dy: 0, k }), force(P, o, { x: x2 * k, y: Y * k, dx: sg * L * k, dy: 0, k }), charge(P, o, { x: X0 * k, y: Y * k, k, sign: 1 }), charge(P, o, { x: x2 * k, y: Y * k, k, sign: sg }));
  say(e, X0, Y - 60, '+50 nC', 30, P.ink); say(e, x2, Y - 60, (sg > 0 ? '+' : '−') + '50 nC', 30, P.ink); say(e, 480, 720, T.force, 34, P.ink); say(e, 480, 800, fmt(f, 2) + ' mN', 68, dark(P.extra)); say(e, 480, 880, 'F = k Q q / r²', 40, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 480 * k, xlim: [0, 32], ylim: [0, 2.6], xlabel: T.dist, ylabel: T.forceAx, k, ticks: { x: [0, 10, 20, 30].map(v => [v, String(v)]), y: [[0, '0'], [0.56, fmt(0.56, 2)], [2.25, fmt(2.25, 2)]] } });
  add(g.axes); if (seen > 10.05) add(curve(Array.from({ length: 81 }, (_, i) => 10 + ((seen - 10) * i) / 80).map(v => [v, F(v)]), g.tf, P.main, 5, k)); add(dotted([g.tf([r, 0]), g.tf([r, f])], P.ink, k), dot(g.tf([r, f]), P.extra, k));
  return { r, f, sign: sg };
}
