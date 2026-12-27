// Beyond the core course: the Carnot limit gives no power. An engine in a hurry gives most power at one minus the square root of the ratio.
import { motor, band } from '../../../engine/boiler.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { carnot, bestPower, hurried, plant, PLANT, K } from '../../../engine/physics/engines.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.4, 3, 5.8, 8.6, 12.2]; const H = PLANT.steam, C = PLANT.sea, LIMIT = carnot(H, C), BEST = bestPower(H, C), TOP = hurried(BEST, H, C).power, REAL = plant(C).ofSteam, Y = t => 820 - ((t - K(C)) / (K(H) - K(C))) * 480;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = LIMIT - (LIMIT - 0.12) * eio(seg(s, 1.6, 5.2)) + (BEST - 0.12) * eio(seg(s, 6.4, 7.8)), h = hurried(n, H, C), pow = h.power / TOP, line = (y, c, name, w = 6) => { add('<path d="M' + 330 * k + ' ' + y * k + 'H' + 760 * k + '" stroke="' + c + '" stroke-width="' + w * k + '"/>'); if (name) say(e, 310, y + 12, name, 34, c, 'end'); };
  line(Y(K(H)), P.main, H + ' °C'); line(Y(K(C)), P.accent, C + ' °C'); line(Y(h.Th), P.main, '', 4); line(Y(h.Tc), P.accent, '', 4); const w = 6 + 120 * pow; band(e, [430, Y(K(H))], [430, Y(h.Th)], Math.min(w, 90), P.main); band(e, [430, Y(h.Tc)], [430, Y(K(C))], Math.min(w, 90) * (1 - n), P.accent); motor(e, { x: 640, y: (Y(h.Th) + Y(h.Tc)) / 2, r: 50, angle: Math.max(0, s) * 0.3 + 3 * Math.max(0, s - 1.6) * seg(s, 1.6, 4) }); say(e, 780, (Y(K(H)) + Y(h.Th)) / 2 + 12, T.inn, 28, P.main, 'start'); say(e, 780, (Y(h.Th) + Y(h.Tc)) / 2 + 12, T.engine, 28, P.ink, 'start'); say(e, 780, (Y(h.Tc) + Y(K(C))) / 2 + 12, T.out, 28, P.accent, 'start');
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 70], ylim: [0, 1.15], xlabel: T.shareAxis, ylabel: T.powerAxis, k, ticks: { x: [0, 20, 40, 60].map(v => [v, String(v)]), y: [[0, '0'], [1, T.most]] } }), show = seg(s, 7.8, 8.2); add(g.axes); const f = v => hurried(v, H, C).power / TOP; if (show > 0) faded(e, show, () => add(curve(Array.from({ length: 101 }, (_, i) => (LIMIT * i) / 100).map(v => [100 * v, f(v)]), g.tf, P.main, 5, k), dotted([g.tf([100 * BEST, 0]), g.tf([100 * BEST, 1])], P.ink, k, 3))); add(dot(g.tf([100 * n, pow]), P.main, k, 16)); if (s < 1.6) say(e, 1690, 730, fmt(100 * LIMIT, 0) + ' %', 36, P.main); faded(e, show, () => { const [x, y] = g.tf([100 * BEST, 1]); say(e, x / k + 25, y / k - 22, fmt(100 * BEST, 0) + ' %', 38, P.main); say(e, 1470, 915, T.best, 36, P.main); }); faded(e, seg(s, 10, 10.4), () => { add(dotted([g.tf([100 * REAL, 0]), g.tf([100 * REAL, f(REAL)])], P.accent, k, 5)); say(e, 1660, 400, T.real, 32, P.accent, 'start'); say(e, 1660, 446, fmt(100 * REAL, 0) + ' %', 38, P.accent, 'start'); }); return { LIMIT, BEST, REAL };
}
