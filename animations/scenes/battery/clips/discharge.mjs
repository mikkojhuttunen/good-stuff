// Lithium ions move inside the cell, electrons take the outer way through the lamp. Every ion has its electron.
import { inside, can } from '../../../engine/cells.mjs';
import { drawPart } from '../../../engine/circuit.mjs';
import { r1 } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { leave, STEP, FLIGHT } from '../setup.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.9, 4.6, 7, 11.2];

export function draw(e) {
  const { o, P, k, T, s, add } = e, moves = leave(s, 12, 0.6), done = moves.filter(m => m >= 1).length, way = moves.filter(m => m > 0 && m < 1).length;
  // The lamp glows while electrons pass it: the middle of their route.
  const on = Math.min(1, moves.reduce((a, m) => a + Math.max(0, 1 - Math.abs(m - 0.5) * 3), 0));
  add(inside(P, o, { x: 510 * k, y: 610 * k, k, moves, gap: 22 }), drawPart(P, o, 'lamp', { x: 510 * k, y: 350 * k, k: 1.15 * k, look: 'picture', lead: 22, on }));
  say(e, 280, 830, T.graphite, 32, P.ink); say(e, 740, 830, T.oxide, 32, P.ink); say(e, 510, 830, T.separator, 26, P.ink); say(e, 280, 872, T.minusPole, 28, P.accent); say(e, 740, 872, T.plusPole, 28, P.main);
  const x = 1130; say(e, x, 330, T.ions, 32, P.main, 'start'); say(e, x, 395, String(done), 60, P.main, 'start'); say(e, x, 490, T.electrons, 32, P.accent, 'start'); say(e, x, 555, String(done), 60, P.accent, 'start');
  add(can(P, o, { x: 1340 * k, y: 740 * k, k: 1.5 * k, length: 260, r: 50, open: true }));
  for (const [y0, y1, name] of [[690, 676, T.graphite], [757, 790, T.oxide]]) { add('<path d="M' + r1(1445 * k) + ' ' + r1(y0 * k) + 'L' + r1(1570 * k) + ' ' + r1(y1 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); say(e, 1582, y1 + 10, name, 28, P.ink, 'start'); } say(e, 1340, 870, T.rolled, 30, P.ink);
  return { done, way, on, step: STEP, flight: FLIGHT };
}
