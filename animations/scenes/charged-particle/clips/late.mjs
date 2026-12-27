// The assumption fails: near the speed of light the period grows with the energy, and the proton falls behind the voltage.
import { charge } from '../../../engine/charges.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { r1, eio, seg } from '../../../engine/core.mjs';
import { say, DASH } from '../../../engine/pair.mjs';
import { late, slower, SLIP, Q } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 4.8, 7.2, 9.4]; const X = 510, Y = 560, R = 210;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, real = s > 7.6, E = real ? SLIP.energy / Q / 1e6 : 1 + 9 * eio(seg(s, 0.8, 2.4)) + 14 * eio(seg(s, 3, 4.6)) + 176 * eio(seg(s, 5.4, 7)), lag = real ? 90 : late(E), a = (Math.min(lag, 359) * Math.PI) / 180, at = q => [(X - R * Math.sin(q)) * k, (Y - R * Math.cos(q)) * k], many = lag >= 360;
  add('<circle cx="' + r1(X * k) + '" cy="' + r1(Y * k) + '" r="' + r1(R * k) + '" fill="' + (P.lens || P.accent) + '" fill-opacity=".35" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/><path d="M' + r1(X * k) + ' ' + r1((Y - R - 40) * k) + 'V' + r1((Y - R + 40) * k) + '" stroke="' + P.extra + '" stroke-width="' + r1(9 * k) + '" stroke-linecap="round"/>'); say(e, X, Y - R - 62, T.voltage, 32, dark(P.extra));
  if (lag > 1) add('<path d="M' + r1(X * k) + ' ' + r1(Y * k) + 'L' + at(0).map(r1).join(' ') + 'A' + r1(R * k) + ' ' + r1(R * k) + ' 0 ' + (a > Math.PI ? 1 : 0) + ' 0 ' + at(a).map(r1).join(' ') + 'Z" fill="' + P.main + '" fill-opacity=".25"/>'); const p = at((lag * Math.PI) / 180); add(charge(P, o, { x: p[0], y: p[1], k, sign: 1, r: 22 }));
  say(e, X, Y + 14, many ? fmt(lag / 360, 1) + ' ' + T.turns : fmt(lag, 0) + '°', 54, P.main); say(e, X, 850, real ? T.run + ' ' + SLIP.pushes : T.after, 32, P.ink); say(e, X, 915, fmt(E, real ? 1 : 0) + ' MeV', 56, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 215], ylim: [0.94, 1.24], xlabel: T.energyAx, ylabel: T.periodAx, k, ticks: { x: [0, 100, 200].map(v => [v, String(v)]), y: [[1, '100 %'], [1.1, '110 %'], [1.2, '120 %']] } }); add(g.axes, curve([[0, 1], [210, 1]], g.tf, P.extra, 4, k, DASH(k)), curve(Array.from({ length: 41 }, (_, i) => (E * i) / 40).map(v => [v, slower(v)]), g.tf, P.main, 5, k), dot(g.tf([E, slower(E)]), P.main, k)); say(e, 1750, 330 + 440 * (0.24 / 0.3) + 40, T.assumed, 28, dark(P.extra), 'end'); say(e, 1470, 915, 'T = ' + fmt(100 * slower(E), 1) + ' %', 46, P.main);
  return { E, pushes: SLIP.pushes, lag, T: slower(E) };
}
