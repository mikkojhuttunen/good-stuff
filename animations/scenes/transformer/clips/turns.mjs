// Every turn gets the same voltage, so the number of turns sets the voltage.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { bench, U1, N1 } from '../setup.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.6, 7.2, 11];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 3.4 ? 300 : s < 5.8 ? 600 : 1200, U = (U1 * n) / N1, known = s > 1.4; bench(e, { n2: n / 100, phi: 0.9 * Math.sin(s * 3) }); say(e, 330, 800, N1 + ' ' + T.turnsWord, 34, P.accent); say(e, 715, 800, n + ' ' + T.turnsWord, 34, dark(P.extra)); say(e, 140, 700, U1 + ' V', 44, P.accent); say(e, 905, 700, known ? fmt(U, 0) + ' V' : '?', 44, dark(P.extra)); faded(e, seg(s, 1.6, 2), () => say(e, 520, 880, T.each, 34, P.ink));
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 1300], ylim: [0, 13], xlabel: T.n2, ylabel: T.voltage2, k, ticks: { x: [0, 300, 600, 1200].map(v => [v, String(v)]), y: [0, 3, 6, 12].map(v => [v, String(v)]) } }); add(g.axes); faded(e, seg(s, 8.6, 9), () => { add(curve([[0, 0], [1300, 13]], g.tf, dark(P.extra), 5, k)); say(e, 1460, 915, 'U₂/U₁ = N₂/N₁', 48, P.main); }); for (const q of [300, 600, 1200]) if (known && q <= n) add(dot(g.tf([q, q / 100]), dark(P.extra), k, 15)); return { n, U };
}
