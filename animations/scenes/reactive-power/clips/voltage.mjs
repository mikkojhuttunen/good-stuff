// Reactive power and voltage: coils lower the voltage at the end of a line, capacitors and cables raise it.
import { drawPart } from '../../../engine/circuit.mjs';
import { pylon } from '../../../engine/grid.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path, body } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { lineEnd, lineLoss } from '../../../engine/physics/acpower.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.8, 10.6]; const LINE = (P, Q) => ({ U1: 115e3, R: 4, X: 20, P: P * 1e6, Q: Q * 1e6 }), end = (P, Q) => lineEnd(LINE(P, Q)) / 1e3;   // kV; MW, Mvar

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, night = eio(seg(s, 5.8, 6.8)), reactor = eio(seg(s, 8.6, 9.8)), motor = eio(seg(s, 0.9, 2)) * (1 - night), cap = eio(seg(s, 3.4, 4.4)) * (1 - night), Q = 60 * motor - 60 * cap - 40 * night + 40 * reactor, W = 100 - 80 * night, U = end(W, Q), loss = lineLoss(LINE(W, Q));
  const Y = 440; add(path(P, [[190, Y], [900, Y]], { k, width: 6 }), body(P, { x: 170, y: Y + 60, r: 48, k, color: P.lens || P.accent }), pylon(P, { x: 400, y: 700, h: 260, k }), pylon(P, { x: 560, y: 700, h: 260, k }), path(P, [[170, Y + 12], [170, Y], [190, Y]], { k, width: 6 }), path(P, [[110, 700], [960, 700]], { k, width: 4 })); say(e, 170, Y + 72, '~', 52, P.ink); say(e, 170, Y - 22, '115 kV', 32, P.accent);
  const load = (x, type, on, label, c, dy = 0) => faded(e, on, () => { add(path(P, [[x, Y], [x, 490]], { k, width: 5 }), path(P, [[x, 650], [x, 700]], { k, width: 5 }), drawPart(P, o, type, { x: x * k, y: 570 * k, k, turn: 90, lead: 80, look: 'symbol' })); say(e, x, 742 + dy, label, 28, c); }); load(680, 'resistor', 1, T.homes, P.ink); load(790, 'coil', Math.max(motor, reactor), night > 0.5 ? T.reactor : T.motors, dark(P.extra), 40); load(900, 'capacitor', Math.max(cap, night), night > 0.5 ? T.cable : T.bank, P.accent); say(e, 850, Y - 28, fmt(U, 0) + ' kV', 48, P.main); say(e, 500, 835, (night > 0.5 ? T.nightName : T.dayName) + ', ' + fmt(W, 0) + ' MW', 36, P.ink); say(e, 500, 885, T.net + ' ' + fmt(Math.abs(Q), 0) + ' Mvar ' + (Math.abs(Q) < 1 ? '' : Q > 0 ? T.ind : T.capa), 32, Math.abs(Q) < 1 ? P.ink : Q > 0 ? dark(P.extra) : P.accent); say(e, 500, 940, T.wire + ' ' + fmt(loss.I, 0) + ' A, ' + T.lost + ' ' + fmt(loss.loss / 1e6, 1) + ' MW', 32, P.main);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [-60, 60], ylim: [92, 128], xlabel: T.qX, ylabel: T.uY, k, ticks: { x: [[-60, '60'], [-30, '30'], [0, '0'], [30, '30'], [60, '60']], y: [100, 110, 120].map(v => [v, String(v)]) } }), row = (W0, c, d) => add(curve(Array.from({ length: 41 }, (_, i) => -60 + 3 * i).map(q => [q, end(W0, q)]), g.tf, c, 5, k, d ? 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"' : '')); add(g.axes, dotted([g.tf([-60, 110]), g.tf([60, 110])], P.ink, k, 3)); row(100, P.main); faded(e, night, () => row(20, P.accent, true)); add(dot(g.tf([Q, U]), night > 0.5 ? P.accent : P.main, k, 14)); say(e, 1190, 905, T.leftCap, 28, P.accent, 'start'); say(e, 1755, 905, T.rightCoil, 28, dark(P.extra), 'end'); say(e, 1470, 948, T.why, 26, P.ink); return { Q, W, U, I: loss.I, loss: loss.loss / 1e6 };
}
