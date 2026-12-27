// Two protons repel each other. Heat is far too weak to push them together.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { light } from '../../../engine/nuclei.mjs';
import { choices } from '../../../engine/story.mjs';
import { hill, thermal, turning, TOUCH, SUN } from '../../../engine/physics/fusion.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, near = eio(seg(s, 4.4, 5.8)), back = seg(s, 6.2, 8), gap = 520 - 330 * near + 200 * back, C = 640, y = 330, p = [C - gap / 2, C + gap / 2]; p.forEach((x, i) => { add(light(P, { x, y, Z: 1, A: 1, k, r: 32 })); say(e, x, y + 78, 'p', 32, P.ink); const d = i ? 1 : -1; if (s > 4.4) { const F = Math.min(150, 26000 / gap); arrow(e, [x + d * 42, y], [x + d * (42 + F), y], P.main, 11); } }); if (s > 4.4) say(e, C, y - 62, T.repel, 32, P.main);
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.barrier, 420, 560); const Eh = hill(TOUCH) * 1000, Et = thermal(SUN.T); faded(e, seg(s, 8, 8.5), () => { const g = plot(P, o, { x: 210 * k, y: 500 * k, w: 560 * k, h: 330 * k, xlim: [0, 21], ylim: [-260, 800], xlabel: T.distance, ylabel: T.energy, k, ticks: { x: [2, 10, 20].map(v => [v, String(v)]), y: [[0, '0'], [Math.round(Eh), fmt(Eh, 0)]] } }), u = seg(s, 8.6, 10.4), pts = Array.from({ length: 80 }, (_, i) => 21 - (19 * i) / 79).map(r => [r, hill(r) * 1000]); add(g.axes, curve(pts.slice(0, Math.max(2, Math.round(80 * u))), g.tf, P.main, 7, k)); if (u >= 1) add(curve([[2, Eh], [1.8, 200], [1.6, -240], [0.2, -240]], g.tf, P.accent, 7, k)); add(dotted([g.tf([0, 0]), g.tf([21, 0])], P.ink, k, 3)); faded(e, seg(s, 13, 13.5), () => { add(curve([[4, Et * 3], [21, Et * 3]], g.tf, dark(P.extra), 8, k)); say(e, g.tf([14.5, 0])[0] / k, g.tf([0, -95])[1] / k, T.heatLine, 30, dark(P.extra)); }); faded(e, seg(s, 10.4, 10.9), () => say(e, g.tf([1.9, 0])[0] / k + 20, g.tf([0, -215])[1] / k, T.well, 30, P.accent, 'start')); });
  const X = 850; faded(e, seg(s, 10, 10.5), () => { say(e, X, 560, T.top, 32, P.main, 'start'); say(e, X, 608, fmt(Eh, 0) + ' keV', 40, P.main, 'start'); }); faded(e, seg(s, 13, 13.5), () => { say(e, X, 680, T.mean, 32, dark(P.extra), 'start'); say(e, X, 728, fmt(Et, 0) + ' keV', 40, dark(P.extra), 'start'); }); faded(e, seg(s, 17, 17.5), () => say(e, X, 810, T.tooWeak, 38, P.ink, 'start')); return { Eh, Et, ratio: Eh / Et, turn: turning(Et) };
}
