// Three lanes with a common distance scale. The nose of a car is at its distance.
import { car, wheelTurn, SIZES } from '../../engine/car.mjs';
import { r1 } from '../../engine/core.mjs';
import { say } from '../../engine/pair.mjs';
import { CARS } from './setup.mjs';
export const X0 = 330, PX = 3.2, LANES = [405, 620, 835], xOf = km => X0 + km * PX;
export function lanes(e, { km, end, w = 1, sums = false }) {
  const { P, o, k, T, add, fmt } = e, line = (y, x1, x2) => add('<path d="M' + r1(x1 * k) + ' ' + r1(y * k) + 'H' + r1(x2 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>');
  CARS.forEach((c, i) => { const y = LANES[i], d = km[i], done = d >= end[i] - 0.01; line(y, 60, 1860); add(car(P, o, { x: (xOf(d) - SIZES[c.size].L * 0.31) * k, y: y * k, k: 0.62 * k, size: c.size, turn: wheelTurn(d * PX, 0.62), cut: true, level: 1 - d / end[i] })); say(e, 110, y + 44, T.names[i] + ': ' + c.E + ' kWh, ' + fmt(c.c * w, w > 1 && i ? 1 : 0) + ' kWh/100 km', 30, P.ink, 'start'); if (done && sums) say(e, 1590, y + 46, c.E + ' / ' + fmt(c.c * w, w > 1 && i ? 1 : 0) + ' × 100 km =', 32, P.ink, 'end'); if (d > 0) say(e, 1810, y + 48, fmt(d, 0) + ' km', 46, done ? P.main : P.ink, 'end'); });
  for (const v of [0, 100, 200, 300, 400]) say(e, xOf(v), 935, v + (v === 400 ? ' km' : ''), 28, P.ink);
}
