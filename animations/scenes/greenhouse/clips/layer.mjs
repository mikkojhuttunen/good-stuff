// One layer of air: it lets the sunlight in, takes infrared and sends it both up and down.
import { ground, airLayer, beam } from '../../../engine/atmosphere.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, minus } from '../../../engine/pair.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { Q, C, EPS, layerAt } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.2, 7, 8.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, eps = EPS * eio(seg(s, 1, 4.6)), q = layerAt(eps), num = (x, y, v, col, a = 'start') => say(e, x, y, fmt(v, 0), 38, col, a);
  add(airLayer(P, { x: 110, y: 490, w: 800, h: 70, k, op: eps })); add(beam(P, { x: 200, y1: 270, y2: 800, value: Q, k, color: P.extra })); num(240, 320, Q, dark(P.extra)); add(beam(P, { x: 430, y1: 810, y2: eps > 0.02 ? 565 : 290, value: q.up, k, color: P.main, wavy: true })); num(480, 690, q.up, P.main);
  if (eps > 0.02) add(beam(P, { x: 430, y1: 485, y2: 290, value: q.through, k, color: P.main, wavy: true })); num(480, 340, q.through, P.main); if (eps > 0.02) { add(beam(P, { x: 720, y1: 485, y2: 290, value: q.layer, k, color: P.accent, wavy: true }), beam(P, { x: 720, y1: 565, y2: 800, value: q.layer, k, color: P.accent, wavy: true })); num(760, 340, q.layer, P.accent); num(760, 690, q.layer, P.accent); }
  say(e, 890, 536, T.air, 32, P.ink, 'end'); add(ground(P, { x: 110, y: 810, w: 800, k, ice: 0.9 * (1 - seg(C(q.Ts), -18, 12)) + 0.1 })); say(e, 510, 940, fmt(C(q.Ts), 0).replace('-', '−') + ' °C', 60, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 1], ylim: [-30, 40], xlabel: T.shareLabel, ylabel: T.tempG, k, ticks: { x: [0, 0.5, 1].map(v => [v, Math.round(100 * v) + ' %']), y: [-20, 0, 20, 40].map(v => [v, minus(o, v)]) } }), f = v => C(layerAt(v).Ts), n = 60, end = s > 7.8 ? 1 : eps; add(g.axes, dotted([g.tf([0, 0]), g.tf([1, 0])], P.ink, k, 2)); if (end > 0) add(curve(Array.from({ length: n + 1 }, (_, i) => (end * i) / n).map(v => [v, f(v)]), g.tf, P.main, 6, k)); add(dot(g.tf([eps, f(eps)]), P.main, k)); if (s > 5.8) say(e, 595, 262, fmt(q.through, 0) + ' + ' + fmt(q.layer, 0) + ' = ' + fmt(Q, 0), 36, P.ink); if (eps > 0.77) say(e, 1590, 520, '78 %, +15 °C', 34, P.ink, 'end'); if (s > 7.8) { add(dot(g.tf([1, f(1)]), P.accent, k)); say(e, 1740, 345, '100 %, +' + fmt(f(1), 0) + ' °C', 34, P.accent, 'end'); } return { eps, Ts: C(q.Ts), up: q.up, layer: q.layer, through: q.through, full: f(1) };
}
