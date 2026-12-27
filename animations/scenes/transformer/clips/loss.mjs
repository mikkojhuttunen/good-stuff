// Ten times the voltage, a tenth of the current, a hundredth of the loss.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { house } from '../../../engine/plants.mjs';
import { span, hall, wire } from '../../../engine/network.mjs';
import { seg } from '../../../engine/core.mjs';
import { VILLAGE } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.2, 7.8, 11.6];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, i = s < 4 ? 0 : s < 6.6 ? 1 : 2, q = VILLAGE[i], known = s > 1.6, hot = i === 0 && known, warm = i ? 1 : known ? 0.45 : 0.75, num = v => (v >= 1000 ? String(Math.round(v)).replace(/(\d)(\d{3})$/, '$1 $2') : fmt(v, v < 1 ? 2 : v < 100 ? (v % 1 > 0.05 && v < 30 ? 0 : 0) : 0));
  wire(e, [[318, 548], [330, 548], [330, 457]]); wire(e, [[760, 457], [760, 560]]); add(span(P, { x1: 330, x2: 760, y: 600, h: 230, n: 2, k, w: hot ? 10 : i === 1 ? 7 : 5, color: hot ? P.main : i === 1 ? dark(P.extra) : P.ink })); hall(e, { x: 232, y: 600 }); for (const x of [800, 890, 980]) add(house(P, { x, y: 600, w: 78, k, warm })); add('<path d="M' + 120 * k + ' ' + 600 * k + 'H' + 1040 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, 235, 655, '10 kW', 36, P.ink); say(e, 545, 655, T.line, 32, P.ink); 
  const row = (y, a, b, c) => { say(e, 160, y, a, 36, P.ink, 'start'); say(e, 960, y, b, 44, c, 'end'); }; row(745, T.voltageWord, num(q.U) + ' V', P.accent); faded(e, known ? 1 : seg(s, 1.2, 1.6), () => { row(815, T.currentWord + '  I = P/U', (q.I >= 10 ? fmt(q.I, 0) : fmt(q.I, q.I < 1 ? 2 : 1)) + ' A', dark(P.extra)); row(885, T.lossWord + '  R I²', num(q.loss) + ' W', P.main); }); faded(e, known ? 1 : 0, () => say(e, 960, 945, (q.share >= 0.01 ? fmt(100 * q.share, 0) : fmt(100 * q.share, i === 1 ? 1 : 3)) + ' ' + T.ofPower, 34, P.main, 'end'));
  const lg = Math.log10, g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [2, 4.8], ylim: [-1.3, 3.7], xlabel: T.voltageV, ylabel: T.lossW, k, ticks: { x: [[lg(230), '230'], [lg(2300), '2300'], [lg(23000), '23 000']], y: [[-1, fmt(0.1, 1)], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] } }); add(g.axes); VILLAGE.forEach((v, j) => { if (j < i || (j === i && known)) add(dot(g.tf([lg(v.U), lg(v.loss)]), P.main, k, 15)); }); faded(e, seg(s, 9, 9.4), () => { add(curve([[2.2, lg(1e8 / 10 ** 4.4)], [4.7, lg(1e8 / 10 ** 9.4)]], g.tf, P.main, 5, k)); say(e, 1465, 915, T.rule, 38, P.main); }); return { ...q, i };
}
