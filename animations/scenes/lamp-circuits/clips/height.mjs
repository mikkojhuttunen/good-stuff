// Voltage as height: the battery lifts, the lamps bring down, and round the loop everything adds up to zero.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { LOOP, STOPS, along, spot } from '../setup.mjs';
import { show } from '../draw.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.75, 4.1, 6.9, 10.8]; const WAY = s => Math.max(0, Math.min(6, s * 0.92));

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, u = WAY(s), m = show(e, LOOP, { x: 290, y: 420, unit: 110, look: 'symbol', t: s, wires: 'potential', scale: 400 }), p = m.at(spot(u)); add('<circle cx="' + (p[0] * k).toFixed(1) + '" cy="' + (p[1] * k).toFixed(1) + '" r="' + 19 * k + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, 543, 660, fmt(m.sol.I.B, 2) + ' A', 40, P.accent); say(e, 543, 705, T.everywhere, 28, P.ink); say(e, 543, 770, T.ball, 27, P.main); say(e, 543, 818, T.tone, 27, P.ink);
  const g = plot(P, o, { x: 1110 * k, y: 330 * k, w: 660 * k, h: 420 * k, xlim: [0, 6], ylim: [0, 7], xlabel: T.round, ylabel: T.volt, k, ticks: { x: [], y: [0, 2, 4, 6].map(v => [v, String(v)]) } }); add(g.axes, curve([...STOPS.filter(q => q[0] < u), [u, along(u)]], g.tf, P.main, 7, k), dot(g.tf([u, along(u)]), P.main, k, 14)); const lab = (t, x, y, a, c, anchor = 'start') => { if (u > t) { const q = g.tf([x, y]); say(e, q[0] / k, q[1] / k, a, 34, c, anchor); } };
  lab(0.7, 0.72, 2.8, '+6 V', P.accent); lab(2.2, 2.25, 4.9, '−2 V', dark(P.extra)); lab(4.2, 4.28, 1.9, '−4 V', dark(P.extra)); if (u > 2.2) add(dotted([g.tf([2.15, 6]), g.tf([2.15, 4])], P.ink, k, 3)); faded(e, seg(s, 7.4, 8), () => say(e, 1440, 885, '6 V − 2 V − 4 V = 0', 46, P.ink)); faded(e, seg(s, 9.2, 9.8), () => { say(e, 1440, 942, T.law, 30, P.ink); say(e, 543, 950, T.share, 32, dark(P.extra)); }); return { u, V: along(u), I: m.sol.I.B, U1: m.sol.U.L1, U2: m.sol.U.L2 };
}
