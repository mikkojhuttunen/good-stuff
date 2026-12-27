// The power from moment to moment: one way in a resistor, to and fro in a coil and a capacitor, in turns.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { area, dotted, dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { LAG, wave } from '../../../engine/physics/acpower.mjs';
import { KIND, CX, symbol } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.6, 10]; const AT = [-1, 1.4, 3.8];

export function draw(e) {
  const { o, P, k, T, s, add } = e, now = (Math.max(0, s) * 0.8) % (4 * Math.PI), sums = [];
  KIND.forEach((n, i) => faded(e, i ? seg(s, AT[i], AT[i] + 0.5) : 1, () => { const x = CX[i], m = wave(LAG[n]); symbol(e, i, 315); const g = plot(P, o, { x: (x - 230) * k, y: 450 * k, w: 460 * k, h: 330 * k, xlim: [0, 4 * Math.PI], ylim: [-0.6, 1.1], k, ylabel: T.power, ticks: { x: [], y: [] } }), p = m.p; add(area(P, { tf: g.tf, f: p, a: 0, b: 4 * Math.PI, k }), g.axes, dotted([g.tf([0, 0]), g.tf([4 * Math.PI, 0])], P.ink, k, 3), curve(Array.from({ length: 121 }, (_, j) => (j * Math.PI) / 30).map(a => [a, p(a)]), g.tf, P.ink, 5, k), dot(g.tf([now, p(now)]), P.main, k, 12)); sums.push(m.mean); say(e, x, 850, T.flows[i], 32, i ? P.main : P.accent); }));
  faded(e, seg(s, 6, 6.6), () => { say(e, CX[0], 915, T.active, 36, P.accent); say(e, (CX[1] + CX[2]) / 2, 915, T.reactive, 36, P.main); }); return { means: sums, cancel: wave(LAG.coil).p(now) + wave(LAG.capacitor).p(now) };
}
