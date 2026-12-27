// A LED needs a resistor. Turned round it lets no current through.
import { circuit, drawCircuit } from '../../../engine/circuit.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { LED, ledResistor, ledCurrent } from '../../../engine/physics/safety.mjs';
import { choices, DASH } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const R = 350, r = 5, FLIP = 16.6;
const build = (back, bare) => circuit({ parts: [{ id: 'B', type: 'battery', from: [0, 3], to: [0, 0], emf: LED.battery }, ...(bare ? [] : [{ id: 'R', type: 'resistor', from: [1, 0], to: [4, 0], R: R - r }]), back ? { id: 'D', type: 'led', from: [5, 3], to: [5, 0], Vf: LED.Vf, r, full: 0.02 } : { id: 'D', type: 'led', from: [5, 0], to: [5, 3], Vf: LED.Vf, r, full: 0.02 }], wires: [[[0, 0], [1, 0]], [[bare ? 1 : 4, 0], [5, 0]], [[5, 3], [0, 3]]] });
export function draw(e) {
  const { P, o, k, T, s, add, fmt, dark } = e, back = s >= FLIP, c = build(back, s < 3.8), sol = c.solve(), I = sol.I.D, d = drawCircuit(P, o, c, { at: [240 * k, 370 * k], unit: 84, k, sol: s < 3.8 ? null : sol, q: s < 4 ? null : Object.fromEntries(Object.entries(sol.I).map(([n, i]) => [n, i * (s - 4)])), marks: { scale: 4500, idle: false }, labels: false }); add(d.svg); say(e, 190, 505, '9 V', 36, P.ink, 'end'); if (s >= 3.8) say(e, 450, 330, s < 7.4 ? 'R = ?' : 'R = ' + R + ' Ω', 36, P.main); say(e, 738, 505, 'LED', 36, dark(P.extra), 'start');
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.led, 250, 740); faded(e, seg(s, 4, 4.5), () => { say(e, 120, 740, T.ledNeeds, 34, dark(P.extra), 'start'); }); faded(e, seg(s, 7.4, 7.9), () => { say(e, 120, 800, T.rest + ' 9 V − 2 V = 7 V', 34, P.main, 'start'); say(e, 120, 856, 'R = 7 V / ' + fmt(0.02, 2) + ' A = ' + fmt(ledResistor(), 0) + ' Ω', 38, P.main, 'start'); }); faded(e, seg(s, 9, 9.5) * (1 - seg(s, FLIP - 0.5, FLIP)), () => say(e, 120, 918, T.shop + ' 390 Ω, ' + fmt(ledCurrent(9, 395) * 1000, 0) + ' mA', 32, P.ink, 'start')); faded(e, seg(s, FLIP, FLIP + 0.5), () => say(e, 120, 918, T.backwards + ' I = ' + fmt(I * 1000, 0) + ' mA', 36, P.accent, 'start'));
  faded(e, seg(s, 11.8, 12.3), () => { const g = plot(P, o, { x: 900 * k, y: 330 * k, w: 460 * k, h: 440 * k, xlim: [0, 2.6], ylim: [0, 65], xlabel: T.volts, ylabel: T.ledCurrent, k, ticks: { x: [0, 1, 2].map(v => [v, String(v)]), y: [0, 20, 60].map(v => [v, String(v)]) } }), u = seg(s, 12.4, 14); add(g.axes, curve([[0, 0], [Math.min(2, 2.32 * u), 0], ...(2.32 * u > 2 ? [[2.32 * u, ((2.32 * u - 2) / r) * 1000]] : [])], g.tf, dark(P.extra), 7, k), dotted([g.tf([0, 20]), g.tf([2.1, 20]), g.tf([2.1, 0])], P.main, k, 5), dot(g.tf([2.1, 20]), P.main, k, 14)); say(e, 922, g.tf([0, 48])[1] / k, T.direct[0], 28, P.main, 'start'); say(e, 922, g.tf([0, 48])[1] / k + 36, T.direct[1], 28, P.main, 'start'); say(e, 1130, 910, T.steep, 32, dark(P.extra)); }); return { I, back, R: ledResistor() };
}
