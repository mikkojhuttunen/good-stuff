// The assumption fails: consumption is not one number. Air drag grows with the square of the speed.
import { car, wheelTurn } from '../../../engine/car.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1, eio, seg } from '../../../engine/core.mjs';
import { curve } from '../../../engine/plot.mjs';
import { pair, say, DASH } from '../../../engine/pair.mjs';
import { at, range, CARS } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 4.8, 7, 9.2];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, v = 50 + 30 * eio(seg(s, 0.8, 2.2)) + 20 * eio(seg(s, 3, 4.4)) + 20 * eio(seg(s, 5.2, 6.6)), q = at(v), y = 560, cx = 560, N = 0.62, f = (yy, F, col, name) => { add(vector((cx - 215) * k, yy * k, (cx - 215 - F * N) * k, yy * k, { color: col, k, width: 10, o })); say(e, cx - 225, yy - 22, name + ' ' + fmt(F, 0) + ' N', 30, dark(col), 'end'); };
  add('<path d="M' + r1(80 * k) + ' ' + r1(y * k) + 'H' + r1(960 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>', car(P, o, { x: cx * k, y: y * k, k, size: 'medium', turn: wheelTurn(s * 160, 1), cut: false })); f(400, q.F.drag, P.accent, T.drag); f(505, q.F.roll, P.extra, T.roll);
  say(e, 760, 380, fmt(v, 0) + ' km/h', 52, P.ink, 'start'); say(e, 300, 740, T.consumption, 34, P.ink); say(e, 300, 810, fmt(q.total, 1), 72, P.main); say(e, 300, 860, 'kWh/100 km', 30, P.ink); say(e, 740, 740, T.range, 34, P.ink); say(e, 740, 810, fmt(q.km, 0) + ' km', 72, P.accent); say(e, 740, 860, T.with65, 30, P.ink);
  const g = pair(e, { end: 130, xticks: [0, 50, 80, 100, 120], xlabel: T.speedAx, top: { lim: [0, 26], ticks: [0, 10, 20], label: T.consAx }, low: { lim: [0, 750], ticks: [0, 200, 400, 600], label: T.rangeAx } }), arc = (tf, h, col) => add(curve(Array.from({ length: 61 }, (_, i) => 50 + ((v - 50) * i) / 60).map(u => [u, h(u)]), tf, col, 5, k));
  add(curve([[0, CARS[1].c], [128, CARS[1].c]], g.f.tf, P.extra, 4, k, DASH(k)), curve([[0, range(1)], [128, range(1)]], g.v.tf, P.extra, 4, k, DASH(k))); arc(g.f.tf, u => at(u).total, P.main); arc(g.v.tf, u => at(u).km, P.accent); say(e, 1130, 290 + 220 * (1 - 18 / 26) - 12, T.fixed, 26, dark(P.extra), 'start');
  for (const [G, h, col] of [[g.f, u => at(u).total, P.main], [g.v, u => at(u).km, P.accent]]) { const p = G.tf([v, h(v)]); add('<circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(12 * k) + '" fill="' + col + '"/>'); }
  return { v, c: q.total, km: q.km, drag: q.F.drag, roll: q.F.roll };
}
