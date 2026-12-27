// One lamp is taken out: in series both go dark, in parallel the other does not notice.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { series, parallel } from '../setup.mjs';
import { show } from '../draw.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0.8, 3, 5.4, 7.6, 10.2]; const A = 1.9, B = 4.3;

export function draw(e) {
  const { P, k, T, s, add, fmt } = e, ga = s > A, gb = s > B, a = show(e, series(ga), { x: 150, y: 480, unit: 118, t: s }), b = show(e, parallel(gb), { x: 1010, y: 440, unit: 112, t: s }), hole = (p, r) => add('<rect x="' + (p[0] - 48) * k + '" y="' + (p[1] - 105) * k + '" width="' + 96 * k + '" height="' + 128 * k + '" fill="' + P.ground + '"/><circle cx="' + p[0] * k + '" cy="' + (p[1] - 30) * k + '" r="' + r * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-dasharray="' + 10 * k + ' ' + 9 * k + '"/>');
  if (ga) hole(a.at([5, 0]), 42); if (gb) hole(b.at([3, 1.9]), 42); say(e, 504, 590, fmt(a.sol.I.A, 2) + ' A', 40, P.ink); say(e, 1234, 800, fmt(b.sol.I.A, 2) + ' A', 40, P.ink); say(e, 504, 350, T.series, 42, P.accent); say(e, 1346, 325, T.parallel, 42, P.accent);
  if (ga) faded(e, seg(s, A, A + 0.5), () => say(e, 504, 945, T.bothOff, 38, P.main)); if (gb) faded(e, seg(s, B, B + 0.5), () => say(e, 1346, 945, T.otherOn, 38, P.main)); faded(e, seg(s, 6.4, 7), () => { say(e, 504, 670, T.path1, 32, P.ink); }); faded(e, seg(s, 8.6, 9.2), () => { say(e, 504, 725, T.old, 32, P.ink); }); return { series: a.sol.I.A, parallel: b.sol.I.A, left: b.sol.P.L1 };
}
