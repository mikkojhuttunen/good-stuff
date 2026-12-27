// A real battery: its own resistance takes a share, so every new lamp makes all of them a little dimmer.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { E0, R, RI, loaded } from '../setup.mjs';
import { show } from '../draw.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0.8, 3, 5.4, 7.8, 11]; const AT = [0, 1.8, 3.6, 4.4], sum = n => (n ? (E0 * R) / (R + n * RI) : E0);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = AT.filter(t => s >= t).length || 1, m = show(e, loaded(n), { x: 270, y: 400, unit: 108, look: 'symbol', t: s, scale: 200 }), U = -m.sol.U.L0 || 0, Un = Math.abs(m.sol.U.L0);
  add('<rect x="' + 200 * k + '" y="' + 425 * k + '" width="' + 140 * k + '" height="' + 385 * k + '" rx="' + 18 * k + '" fill="none" stroke="' + dark(P.extra) + '" stroke-width="' + 4 * k + '" stroke-dasharray="' + 12 * k + ' ' + 9 * k + '"/>'); say(e, 186, 520, '1 Ω', 32, dark(P.extra), 'end'); say(e, 186, 736, '6 V', 32, P.ink, 'end'); say(e, 270, 890, T.inside, 28, dark(P.extra)); say(e, 270, 935, fmt(m.sol.P.r, 2) + ' W', 36, dark(P.extra)); say(e, 700, 890, T.lamps + ' ' + n, 38, P.ink); say(e, 700, 945, fmt(Un, 2) + ' V, ' + fmt(m.sol.P.L0, 2) + ' W', 42, P.main);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 400 * k, xlim: [0, 4.6], ylim: [0, 7], xlabel: T.lampsX, ylabel: T.terminal, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [0, 2, 4, 6].map(v => [v, String(v)]) } }); add(g.axes, dotted([g.tf([0, 6]), g.tf([4.6, 6])], P.ink, k, 3)); faded(e, seg(s, 6.2, 6.8), () => add(curve(Array.from({ length: 47 }, (_, i) => [i / 10, sum(i / 10)]), g.tf, P.accent, 5, k))); for (let i = 1; i <= n; i++) add(dot(g.tf([i, sum(i)]), P.main, k, 13)); say(e, 1735, 372, T.ideal, 28, P.ink, 'end');
  faded(e, seg(s, 6.2, 6.8), () => say(e, 1460, 872, 'U = E − r I', 48, P.accent)); faded(e, seg(s, 9.2, 9.8), () => { say(e, 1460, 922, T.solve[0], 29, P.ink); say(e, 1460, 960, T.solve[1], 29, P.ink); }); return { n, U: Un, P: m.sol.P.L0, line: sum(n), I: m.sol.I.B, back: U, loss: m.sol.P.r };
}
