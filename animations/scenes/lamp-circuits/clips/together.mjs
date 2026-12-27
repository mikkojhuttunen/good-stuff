// Two resistances as one: in series they add, in parallel the currents add.
import { drawPart } from '../../../engine/circuit.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { E0, R, R2, both } from '../setup.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.2, 5.6, 8, 11];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, Rs = R + R2, Rp = both(R, R2), res = (x, y) => drawPart(P, o, 'resistor', { x: x * k, y: y * k, k: 1.15 * k, lead: 90 }), wire = q => path(P, q, { k, width: 4.6 }), a = seg(s, 1.8, 2.3), b = seg(s, 4.2, 4.7);
  say(e, 300, 345, '12 Ω', 34, P.accent); say(e, 640, 345, '24 Ω', 34, dark(P.extra)); add(res(300, 400), res(640, 400)); faded(e, a, () => { add(wire([[160, 560], [200, 560]]), res(300, 560), res(500, 560), wire([[600, 560], [640, 560]])); say(e, 400, 515, T.series, 30, P.ink); say(e, 700, 574, '12 + 24 = ' + fmt(Rs, 0) + ' Ω', 40, P.ink, 'start'); }); faded(e, b, () => { add(wire([[160, 760], [220, 760]]), wire([[300, 700], [220, 700], [220, 820], [300, 820]]), res(400, 700), res(400, 820), wire([[500, 700], [580, 700], [580, 820], [500, 820]]), wire([[580, 760], [640, 760]])); say(e, 400, 650, T.parallel, 30, P.ink); say(e, 700, 740, '1/R = 1/12 + 1/24', 36, P.main, 'start'); say(e, 700, 795, 'R = ' + fmt(Rp, 0) + ' Ω', 40, P.main, 'start'); });
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 7], ylim: [0, 0.95], xlabel: T.voltage, ylabel: T.currentA, k, ticks: { x: [0, 2, 4, 6].map(v => [v, String(v)]), y: [0, 0.25, 0.5, 0.75].map(v => [v, fmt(v, v % 0.5 ? 2 : v ? 1 : 0)]) } }), line = (r, c, d, n) => { add(curve([[0, 0], [6.6, 6.6 / r]], g.tf, c, 6, k, d ? 'stroke-dasharray="' + d.split(' ').map(v => v * k).join(' ') + '"' : '')); const q = g.tf([6.6, 6.6 / r]); say(e, q[0] / k + 12, q[1] / k + 10, n, 30, c, 'start'); }; add(g.axes); line(R, P.accent, '', '12 Ω'); line(R2, dark(P.extra), '16 9', '24 Ω'); faded(e, a, () => line(Rs, P.ink, '3 11', '36 Ω')); faded(e, b, () => line(Rp, P.main, '', '8 Ω'));
  faded(e, seg(s, 6.6, 7.2), () => { add(dotted([g.tf([6, 0]), g.tf([6, 0.75])], P.ink, k, 3)); for (const [r, c] of [[R, P.accent], [R2, dark(P.extra)], [Rp, P.main]]) add(dot(g.tf([6, 6 / r]), c, k, 12)); say(e, 1460, 908, fmt(E0 / R, 2) + ' A + ' + fmt(E0 / R2, 2) + ' A = ' + fmt(E0 / Rp, 2) + ' A', 42, P.main); }); faded(e, seg(s, 9.4, 10), () => { say(e, 1460, 955, T.steeper, 30, P.ink); say(e, 480, 935, T.any, 30, P.ink); }); return { Rs, Rp, I: E0 / Rp };
}
