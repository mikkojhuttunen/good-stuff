// The grid as a circuit: coils make the current late, and part of the power only swings back and forth. A capacitor cancels the delay.
import { drawPart } from '../../../engine/circuit.mjs';
import { hand } from '../../../engine/grid.mjs';
import { curve } from '../../../engine/plot.mjs';
import { area, dotted } from '../../../engine/board.mjs';
import { say, faded, pair } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { ac } from '../../../engine/physics/grid.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 4.8, 7.6, 10]; const LATE = Math.PI / 3;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, late = eio(seg(s, 1, 2.2)), cap = eio(seg(s, 5.8, 7.2)), IL = Math.tan(LATE) * late, IC = Math.tan(LATE) * cap, q = IL - IC, phi = Math.atan(q), I = Math.hypot(1, q), z = 0.5, m = ac(phi), a0 = 1.1 + 0.5 * Math.max(0, s), C = [330, 560], R = 190;
  const load = (x, type, on, label, dy = 0) => faded(e, on, () => { add(path(P, [[x, 385], [x, 480]], { k, width: 5 }), path(P, [[x, 640], [x, 735]], { k, width: 5 }), drawPart(P, o, type, { x: x * k, y: 560 * k, k, turn: 90, lead: 80, look: 'symbol' })); say(e, x, 785 + dy, label, 28, P.ink); }); add(path(P, [[600, 385], [960, 385]], { k, width: 5 }), path(P, [[600, 735], [960, 735]], { k, width: 5 })); load(660, 'resistor', 1, T.heat); load(790, 'coil', late, T.motor, 42); load(920, 'capacitor', cap, T.cap);
  add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + R * Math.cos((j * Math.PI) / 36), C[1] + R * Math.sin((j * Math.PI) / 36)]), { k, width: 3, op: 0.35 }), hand(P, { x: C[0], y: C[1], r: R, angle: a0, k, color: P.accent, o, width: 18 }), hand(P, { x: C[0], y: C[1], r: R * z * I, angle: a0 - phi, k, color: P.main, o, width: 6 })); say(e, 330, 850, T.volt, 30, P.accent); say(e, 330, 890, T.curr, 30, P.main);
  const g = pair(e, { end: 40, xticks: [0, 20, 40], xlabel: T.ms, top: { lim: [-1.15, 1.15], ticks: [], label: T.ui }, low: { lim: [-1.1, 3.2], ticks: [], label: T.pow } }), w = u => (2 * Math.PI * u) / 20, row = (tf, f, c, l, dash) => add(curve(Array.from({ length: 121 }, (_, i) => i / 3).map(u => [u, f(u)]), tf, c, l, k, dash ? 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"' : '')), p = u => m.p(w(u)) * I;
  add(area(P, { tf: g.v.tf, f: p, a: 0, b: 40, k })); row(g.f.tf, u => m.u(w(u)), P.accent, 6); row(g.f.tf, u => z * I * m.i(w(u)), P.main, 6, true); row(g.v.tf, p, P.ink, 5); add(dotted([g.v.tf([0, 1]), g.v.tf([40, 1])], P.ink, k, 5));
  say(e, 500, 940, T.cosphi + ' ' + fmt(Math.cos(phi), 2) + ',  ' + T.current + ' ' + fmt(I, 1) + '-' + T.fold, 32, P.ink); return { cos: Math.cos(phi), I, mean: Math.cos(phi) * I };
}
