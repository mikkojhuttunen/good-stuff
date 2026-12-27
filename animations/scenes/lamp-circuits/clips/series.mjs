// Two lamps one after the other: the same current through both, but only half of what one lamp had.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { single, series } from '../setup.mjs';
import { show, meter } from '../draw.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0.6, 2.8, 5, 7.4, 10.2];

export function draw(e) {
  const { P, T, s, fmt, dark } = e, two = s > 1.7, m = show(e, two ? series() : single(), { x: 190, y: 430, unit: 125, t: two ? s - 1.7 : s }), W = single().solve().P.L1, w = series().solve(); say(e, 565, 930, two ? T.twoSeries : T.oneLamp, 36, P.ink); say(e, 565, 545, fmt(m.sol.I.A, 2) + ' A', 46, P.accent);
  const X = 1130, C = [1500, 1800]; say(e, C[0], 380, T.oneLamp, 32, P.ink, 'end'); faded(e, seg(s, 1.7, 2.2), () => say(e, C[1], 380, T.series, 32, P.ink, 'end'));
  const row = (y, n, a, b, t, c) => { say(e, X, y, n, 32, P.ink, 'start'); say(e, C[0], y, a, 40, c, 'end'); faded(e, seg(s, t, t + 0.5), () => say(e, C[1], y, b, 40, c, 'end')); }; row(465, T.current, fmt(0.5, 2) + ' A', fmt(w.I.A, 2) + ' A', 3.6, P.accent); row(545, T.perLamp, '6 V', fmt(Math.abs(w.U.L1), 0) + ' V', 5.8, P.accent); row(625, T.power, fmt(W, 2) + ' W', fmt(w.P.L1, 2) + ' W', 5.8, P.main);
  faded(e, seg(s, 8.4, 9), () => { say(e, X, 740, T.oneLamp, 30, P.ink, 'start'); meter(e, 1440, 715, 360, 1, P.extra); say(e, X, 800, T.eachSeries, 30, P.ink, 'start'); meter(e, 1440, 775, 360, w.P.L1 / W, P.extra); say(e, 1600, 855, T.light, 28, P.ink); say(e, 1465, 915, T.filament, 30, dark(P.main)); }); return { I: m.sol.I.A, U: Math.abs(w.U.L1), P: w.P.L1, one: W };
}
