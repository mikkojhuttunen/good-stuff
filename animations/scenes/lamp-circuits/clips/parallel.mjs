// Two lamps side by side: each as bright as one alone, and the battery gives twice the current.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { parallel } from '../setup.mjs';
import { show, meter } from '../draw.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0.6, 2.8, 5, 7.4, 10.2];

export function draw(e) {
  const { P, T, s, fmt } = e, two = s > 1.7, c = parallel(false, two ? 2 : 1), m = show(e, c, { x: 190, y: 400, unit: 120, t: two ? s - 1.7 : s }), a = parallel(false, 1).solve(), b = parallel().solve(); say(e, 550, 950, two ? T.twoParallel : T.oneLamp, 36, P.ink); say(e, 430, 790, fmt(m.sol.I.A, 2) + ' A', 42, P.main); if (two) faded(e, seg(s, 3.6, 4.1), () => { say(e, 700, 372, fmt(b.I.L1, 2) + ' A', 34, P.accent); say(e, 700, 600, fmt(b.I.L2, 2) + ' A', 34, P.accent); });
  const X = 1130, C = [1500, 1800]; say(e, C[0], 380, T.oneLamp, 32, P.ink, 'end'); faded(e, seg(s, 1.7, 2.2), () => say(e, C[1], 380, T.parallel, 32, P.ink, 'end'));
  const row = (y, n, p, q, t, col) => { say(e, X, y, n, 32, P.ink, 'start'); say(e, C[0], y, p, 40, col, 'end'); faded(e, seg(s, t, t + 0.5), () => say(e, C[1], y, q, 40, col, 'end')); }; row(465, T.perLamp, '6 V', '6 V', 2.2, P.accent); row(545, T.perCurrent, fmt(a.I.L1, 2) + ' A', fmt(b.I.L1, 2) + ' A', 3.6, P.accent); row(625, T.battery, fmt(a.I.A, 2) + ' A', fmt(b.I.A, 2) + ' A', 5.8, P.main);
  faded(e, seg(s, 5.8, 6.3), () => say(e, 1465, 710, fmt(b.I.L1, 2) + ' A + ' + fmt(b.I.L2, 2) + ' A = ' + fmt(b.I.A, 2) + ' A', 40, P.main)); faded(e, seg(s, 8.4, 9), () => { say(e, X, 760, T.howLong, 32, P.accent, 'start'); say(e, X, 815, T.lasts, 30, P.ink, 'start'); meter(e, 1400, 790, 400, 1, P.accent); say(e, X, 875, T.lastsTwo, 30, P.ink, 'start'); meter(e, 1400, 850, 400, a.I.A / b.I.A, P.accent); }); return { total: m.sol.I.A, each: b.I.L1, both: b.I.A };
}
