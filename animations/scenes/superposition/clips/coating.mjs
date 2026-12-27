// Beyond the core course: a thin layer on a lens makes two reflections that cancel.
import { arrow } from '../../../engine/plane.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { FILM, thickness, bare, coated, steps } from '../../../engine/physics/superposition.mjs';
import { rope, path, LONG } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.4, 6.4, 9, 12.6]; const R = steps()[1] / steps()[0], Y = 640, D = 110, X = [120, 620];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, film = eio(seg(s, 1.8, 2.8)), h = D * film, rect = (y, hh, c) => add('<rect x="' + X[0] * k + '" y="' + y * k + '" width="' + (X[1] - X[0]) * k + '" height="' + hh * k + '" fill="' + c + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); rect(Y, 240, mix(P.accent, P.ground, 0.25)); if (h > 1) rect(Y - h, h, mix(P.extra, P.ground, 0.4)); say(e, 140, 850, T.glass, 34, P.ink, 'start'); faded(e, film, () => say(e, 140, Y - 38, T.layer, 32, P.ink, 'start'));
  const top = Y - h, a = [330, top], c = [365, Y], b = [400, top]; arrow(e, [200, top - 270], a, P.accent, 11); arrow(e, a, [460, top - 270], P.main, 8); if (film > 0.98) faded(e, seg(s, 2.8, 3.2), () => { path(e, [a, c, b], dark(P.extra), 6); arrow(e, b, [530, top - 270], dark(P.extra), 8); }); else if (film < 0.02) path(e, [a, [410, 860]], P.accent, 9); if (film > 0.98) path(e, [c, [430, 860]], P.accent, 9);
  faded(e, seg(s, 4.4, 5), () => { path(e, [[650, top], [650, Y]], P.ink, 5); path(e, [[636, top], [664, top]], P.ink, 5); path(e, [[636, Y], [664, Y]], P.ink, 5); say(e, 676, Y - 60, T.quarter, 32, P.ink, 'start'); say(e, 676, Y - 14, fmt(thickness(), 0) + ' nm', 36, P.ink, 'start'); });
  faded(e, seg(s, 5.2, 5.8), () => { const W = [660, 1030], ph = s * 2, f = x => Math.cos((x - W[0]) / 22 - ph); rope(e, f, ...W, 290, 30, P.main, 5, '', 4); rope(e, x => -R * f(x), ...W, 365, 30, dark(P.extra), 5, LONG(k), 4); rope(e, x => (1 - R) * f(x), ...W, 430, 30, P.ink, 5, '', 4); say(e, 850, 492, T.nearly, 30, P.ink); steps().forEach((r, i) => say(e, 1050, 300 + 75 * i, fmt(r * r * 100, 1) + ' %', 30, i ? dark(P.extra) : P.main, 'start')); say(e, 1050, 440, fmt(coated(550) * 100, 1) + ' %', 30, P.ink, 'start'); });
  const g = plot(P, o, { x: 1290 * k, y: 330 * k, w: 480 * k, h: 440 * k, xlim: [390, 710], ylim: [0, 5], xlabel: T.colour, ylabel: T.reflected, k, ticks: { x: [400, 550, 700].map(v => [v, String(v)]), y: [0, 1, 2, 3, 4].map(v => [v, v + ' %']) } }); add(g.axes, dotted([g.tf([400, bare() * 100]), g.tf([700, bare() * 100])], P.accent, k, 6)); say(e, 1530, g.tf([0, bare() * 100])[1] / k - 14, T.plain + ' ' + fmt(bare() * 100, 1) + ' %', 32, P.accent); faded(e, seg(s, 7.4, 8), () => { add(dot(g.tf([550, coated(550) * 100]), P.main, k, 16)); say(e, g.tf([550, 0])[0] / k, g.tf([0, coated(550) * 100])[1] / k + 52, fmt(coated(550) * 100, 1) + ' %', 34, P.main); }); const u = seg(s, 9.8, 11.4); if (u > 0) { const side = m => Array.from({ length: 41 }, (_, i) => 550 + (m * 150 * u * i) / 40).map(l => [l, coated(l) * 100]); add(curve(side(-1), g.tf, P.main, 6, k), curve(side(1), g.tf, P.main, 6, k)); } return { bare: bare() * 100, best: coated(550) * 100, blue: coated(400) * 100, red: coated(700) * 100, d: thickness(), ratio: R };
}
