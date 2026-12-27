// Current and voltage of a cell: the power is the area of a rectangle, and the inverter looks for the largest one.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { CELL } from '../../../engine/physics/solar.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6, 9.2, 12.6]; const V1 = 0.45;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, v = CELL.Voc * eio(seg(s, 1.4, 2.8)) - (CELL.Voc - V1) * eio(seg(s, 4, 5)) + (CELL.V - V1) * eio(seg(s, 6.8, 8.4)), i = Math.max(0, CELL.at(v)), p = v * i, a = plot(P, o, { x: 200 * k, y: 330 * k, w: 620 * k, h: 440 * k, xlim: [0, 0.8], ylim: [0, 15], xlabel: T.volts, ylabel: T.amps, k, ticks: { x: [0, 0.2, 0.4, 0.6, 0.8].map(q => [q, fmt(q, 1)]), y: [0, 5, 10, 15].map(q => [q, String(q)]) } }), b = plot(P, o, { x: 1140 * k, y: 330 * k, w: 620 * k, h: 440 * k, xlim: [0, 0.8], ylim: [0, 10], xlabel: T.volts, ylabel: T.watts, k, ticks: { x: [0, 0.2, 0.4, 0.6, 0.8].map(q => [q, fmt(q, 1)]), y: [0, 5, 10].map(q => [q, String(q)]) } }), xs = m => Array.from({ length: 121 }, (_, j) => (m * j) / 120);
  const [x0, y0] = a.tf([0, 0]), [x1, y1] = a.tf([v, i]); add('<rect x="' + x0 + '" y="' + y1 + '" width="' + Math.max(0, x1 - x0) + '" height="' + Math.max(0, y0 - y1) + '" fill="' + P.extra + '" fill-opacity=".45"/>', a.axes, b.axes, curve(xs(CELL.Voc).map(q => [q, CELL.at(q)]), a.tf, P.accent, 6, k)); const seen = s < 4 ? 0 : seg(s, 4, 6.8); if (seen > 0) add(curve(xs(CELL.Voc * seen).map(q => [q, q * CELL.at(q)]), b.tf, P.main, 6, k)); add(dot([x1, y1], P.ink, k, 15)); add(dot(b.tf([v, p]), P.ink, k, 15)); if (s > 1) { if (p > 1.5) say(e, (x0 + x1) / 2 / k, (y0 + y1) / 2 / k + 12, fmt(p, 1) + ' W', 46, P.ink); else say(e, 480, 560, '0 W', 46, P.main); }
  faded(e, seg(s, 8.6, 9), () => { const [x, y] = b.tf([CELL.V, CELL.P]); add(dotted([b.tf([CELL.V, 0]), [x, y]], P.ink, k, 4)); say(e, x / k, y / k - 28, fmt(CELL.P, 1) + ' W, ' + fmt(CELL.V, 2) + ' V', 38, P.main); }); faded(e, seg(s, 10.4, 10.8), () => { say(e, 510, 915, CELL.cells + ' ' + T.series, 36, P.accent); say(e, 1450, 915, fmt(CELL.cells * CELL.V, 0) + ' V, ' + fmt(CELL.I, 0) + ' A, ' + Math.round((CELL.cells * CELL.P) / 10) * 10 + ' W', 42, P.main); }); return { V: CELL.V, P: CELL.P, Voc: CELL.Voc, I0: CELL.at(0), panel: CELL.cells * CELL.P, at: p };
}
