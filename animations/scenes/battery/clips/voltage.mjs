// A charger must have a higher voltage than the cell: I = (U - E) / r. Then ions and electrons go back.
import { inside } from '../../../engine/cells.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say } from '../../../engine/pair.mjs';
import { r1, eio, seg } from '../../../engine/core.mjs';
import { E, intoCell, back } from '../setup.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.6, 4.6, 7.3, 10];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, U = E + 0.1 * eio(seg(s, 1.8, 2.4)) + 0.1 * eio(seg(s, 4.9, 5.5)), I = intoCell(U);
  const slow = back(s, 5, 2, 2.2, 1.5), moves = slow.map((m, i) => (i > 3 || i < 2 ? m : 1 - seg(s, 5.3 + (3 - i) * 0.75, 8.3 + (3 - i) * 0.75)));
  add(inside(P, o, { x: 510 * k, y: 610 * k, k, moves, gap: 105 }), '<rect x="' + r1(405 * k) + '" y="' + r1(296 * k) + '" width="' + r1(210 * k) + '" height="' + r1(108 * k) + '" rx="' + r1(12 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>');
  say(e, 510, 340, T.charger, 30, P.ink); say(e, 510, 386, fmt(U, 2) + ' V', 40, P.main); say(e, 425, 340, '−', 34, P.accent); say(e, 595, 340, '+', 34, P.main);
  say(e, 280, 830, T.graphite, 32, P.ink); say(e, 740, 830, T.oxide, 32, P.ink); say(e, 510, 885, T.cellE, 36, dark(P.extra));
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [3.65, 3.95], ylim: [0, 6.2], xlabel: T.chargerU, ylabel: T.current, k, ticks: { x: [3.7, 3.8, 3.9].map(v => [v, fmt(v, 1)]), y: [[0, '0'], [2.5, fmt(2.5, 1)], [5, '5']] } });
  add(g.axes, curve([[E, 0], [Math.max(E + 1e-4, U), I]], g.tf, P.main, 5, k), dotted([g.tf([U, 0]), g.tf([U, I])], P.ink, k), dot(g.tf([U, I]), P.extra, k));
  say(e, 1470, 905, s < 1 ? 'I = (U − E)/r' : 'I = (U − E)/r = ' + (I < 0.05 ? '0' : fmt(I, 1)) + ' A', 44, P.main); return { U, I, home: moves.filter(m => m <= 0).length };
}
