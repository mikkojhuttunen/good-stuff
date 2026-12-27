// The filament lamp: most of the light it gives is never seen.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted, area } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { bulb, led, rainbow } from '../../../engine/radiator.mjs';
import { spectral, wien, visible, colour } from '../../../engine/physics/thermal.mjs';
import { LAMP, SUN, range } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8.2, 12];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, hot = seg(s, 6.2, 6.6) * (1 - seg(s, 9, 9.4)), last = seg(s, 9.2, 9.6), Tq = s > 6.4 && s < 9.2 ? SUN : LAMP, n = v => spectral(v, Tq) / spectral(wien(Tq), Tq); bulb(e, { x: last ? 330 : 520, y: 430, color: colour(LAMP) }); faded(e, last, () => { led(e, { x: 760, y: 430 }); say(e, 330, 720, '60 W', 52, P.ink); say(e, 760, 720, '8 W', 52, P.accent); say(e, 545, 790, T.same, 36, P.ink); say(e, 545, 850, T.led, 36, P.accent); }); if (!last) { say(e, 520, 720, '2700 K', 48, P.ink); faded(e, seg(s, 3.8, 4.2) * (s < 6.2 ? 1 : 1), () => { say(e, 520, 800, T.seen2 + ' ' + fmt(100 * visible(LAMP), 0) + ' %', 44, dark(P.extra)); }); faded(e, hot, () => say(e, 520, 870, T.melts, 36, P.main)); }
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 570 * k, h: 440 * k, xlim: [0, 4], ylim: [0, 1.15], xlabel: T.micron, ylabel: T.rel, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [] } }); rainbow(e, g.tf, { y0: 0, y1: 1.15 }); const u = seg(s, 0.8, 1.8); if (u > 0) { add(area(P, { tf: g.tf, f: n, a: 0.7, b: 0.7 + 3.3 * u, k })); add(g.axes); add(curve(range(0.12, 0.12 + 3.88 * u).map(l => [l, n(l)]), g.tf, P.main, 6, k)); say(e, 1700, 400, Tq === SUN ? T.asSun : '2700 K', 38, P.ink, 'end'); faded(e, seg(s, 3.8, 4.2), () => say(e, 1700, 460, T.visible + ' ' + fmt(100 * visible(Tq), 0) + ' %', 36, dark(P.extra), 'end')); if (u >= 1) say(e, Tq === SUN ? 1560 : 1400, 740, T.infrared, 34, P.accent, 'start'); } else add(g.axes); return { share: visible(LAMP), sun: visible(SUN), top: wien(LAMP) };
}
