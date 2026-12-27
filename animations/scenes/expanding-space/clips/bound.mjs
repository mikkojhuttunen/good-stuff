// Beyond the core course: what does not grow, and a question that is still open.
import { spiral, mesh } from '../../../engine/cosmos.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { PER_MLY, MPC } from '../../../engine/physics/cosmos.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6.2, 9.2, 12.6]; const ANDROMEDA = { d: 2.5, v: 110 }, WOULD = ANDROMEDA.d * PER_MLY, MEASURED = [[67.4, 0.5], [73.0, 1.0]].map(q => q.map(v => v / MPC));

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, a = 1 + 0.3 * seg(s, 0.8, 4.6), c = 74 * a, X = 560, Y = 560; mesh(e, { x: X, y: Y, cell: c, x0: 130, x1: 990, y0: 310, y1: 810 }); spiral(e, X - 52, Y, 46, 0.4 + 0.1 * s, P.accent); spiral(e, X + 62, Y - 14, 58, 2 + 0.08 * s, P.accent); for (const [i, j] of [[-4, -2], [-4, 2], [4, 2], [4, -2], [3, 0]]) { const x = X + i * c, y = Y + j * c; if (x > 150 && x < 970 && y > 330 && y < 790) spiral(e, x, y, 30, i + j, P.main); } faded(e, seg(s, 1.8, 2.2), () => { add('<rect x="' + (X - 10 * T.held.length - 8) * k + '" y="' + (Y + 60) * k + '" width="' + (20 * T.held.length + 16) * k + '" height="' + 46 * k + '" fill="' + P.ground + '"/>'); say(e, X, Y + 92, T.held, 32, P.accent); }); say(e, 560, 870, T.grid, 32, P.ink);
  const list = [[330, 3.6, 0], [395, 4, 1], [460, 4.4, 2]]; list.forEach(([y, t, i]) => faded(e, seg(s, t - 1.4, t - 1), () => { say(e, 1110, y, T.things[i], 36, P.ink, 'start'); say(e, 1790, y, i < 2 ? T.no : T.yes, 36, i < 2 ? P.accent : P.main, 'end'); })); faded(e, seg(s, 5, 5.4), () => { say(e, 1110, 560, T.andromeda, 34, P.ink, 'start'); say(e, 1110, 618, T.space + ' +' + fmt(WOULD, 0) + ' km/s', 36, P.main, 'start'); say(e, 1110, 672, T.truth + ' −' + ANDROMEDA.v + ' km/s', 36, P.accent, 'start'); }); faded(e, seg(s, 7.4, 7.9), () => { const x = q => 1130 + ((q - 19.6) / 4) * 620; add('<path d="M' + 1130 * k + ' ' + 850 * k + 'H' + 1770 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); for (const v of [20, 21, 22, 23]) { add('<path d="M' + x(v) * k + ' ' + 842 * k + 'v' + 16 * k + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, x(v), 890, String(v), 30, P.ink); } MEASURED.forEach(([v, d], i) => { const col = [P.accent, P.main][i]; add('<path d="M' + x(v - d) * k + ' ' + 810 * k + 'H' + x(v + d) * k + '" stroke="' + col + '" stroke-width="' + 7 * k + '"/>', dot([x(v) * k, 810 * k], col, k, 13)); say(e, x(v) + (i ? -24 : 24), 775, T.ways[i] + ' ' + fmt(v, 1), 32, col, i ? 'start' : 'end'); }); say(e, 1450, 940, T.unit, 32, P.ink); }); return { WOULD, gap: MEASURED[1][0] - MEASURED[0][0] };
}
