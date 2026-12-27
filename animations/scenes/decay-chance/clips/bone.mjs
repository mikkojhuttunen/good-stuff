// Beyond the core course: dating a bone. Counting longer helps against chance, not against dirt.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { age, ageError, dirty, HALF14 } from '../../../engine/physics/chance.mjs';
import { SHARE, MODERN } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8, 12.4]; const A = age(SHARE), E = [400, 10000].map(n => ageError(n)), D = age(dirty(SHARE, MODERN));

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, num = v => String(Math.round(v / 10) * 10).replace(/(\d\d)(\d{3})$/, '$1 $2'), b = (x, y, r) => '<circle cx="' + x * k + '" cy="' + y * k + '" r="' + r * k + '"/>', c = mix(P.extra, P.ground, 0.3); add('<g fill="' + c + '" stroke="' + P.ink + '" stroke-width="' + 10 * k + '">' + b(330, 335, 40) + b(330, 395, 40) + b(720, 335, 40) + b(720, 395, 40) + '<rect x="' + 330 * k + '" y="' + 335 * k + '" width="' + 390 * k + '" height="' + 60 * k + '"/></g><g fill="' + c + '">' + b(330, 335, 40) + b(330, 395, 40) + b(720, 335, 40) + b(720, 395, 40) + '<rect x="' + 325 * k + '" y="' + 337 * k + '" width="' + 400 * k + '" height="' + 56 * k + '"/></g>'); say(e, 525, 500, T.quarter, 38, P.ink);
  const row = (y, u, a, v, col) => faded(e, u, () => { say(e, 150, y, a, 36, P.ink, 'start'); say(e, 1000, y, v, 44, col, 'end'); }); row(610, seg(s, 1.8, 2.2), T.age, num(A) + ' ' + T.years, P.main); row(690, seg(s, 4, 4.4), T.few, '± ' + num(E[0]) + ' ' + T.years, dark(P.extra)); row(770, seg(s, 6.6, 7), T.lots, '± ' + num(E[1]) + ' ' + T.years, P.accent); row(870, seg(s, 9.4, 9.8), T.dirt, '− ' + num(A - D) + ' ' + T.years, P.main);
  const zoom = seg(s, 9, 9.8); faded(e, 1 - 2 * zoom, () => {
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 18], ylim: [0, 105], xlabel: T.kiloyears, ylabel: T.left14, k, ticks: { x: [0, 5.73, 11.46, 17.19].map((v, i) => [v, ['0', fmt(5.7, 1), fmt(11.5, 1), fmt(17.2, 1)][i]]), y: [0, 25, 50, 100].map(v => [v, String(v)]) } }), u = seg(s, 0.8, 1.8); if (s > 4) { const w = (s > 6.6 ? E[1] : E[0]) / 1000, [a] = g.tf([A / 1000 - w, 0]), [z] = g.tf([A / 1000 + w, 0]); add('<rect x="' + a + '" y="' + 330 * k + '" width="' + (z - a) + '" height="' + 440 * k + '" fill="' + (s > 6.6 ? P.accent : P.extra) + '" fill-opacity=".45"/>'); } add(g.axes); if (u > 0) add(curve(Array.from({ length: 91 }, (_, i) => (18 * u * i) / 90).map(x => [x, 100 * 2 ** ((-x * 1000) / HALF14)]), g.tf, P.main, 6, k)); if (u >= 1) add(dotted([g.tf([0, 25]), g.tf([A / 1000, 25]), g.tf([A / 1000, 0])], P.ink, k, 5), dot(g.tf([A / 1000, 25]), P.main, k, 15)); });
  faded(e, 2 * zoom - 1, () => { const h = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [11, 11.7], ylim: [23.8, 26.7], xlabel: T.kiloyears, ylabel: T.left14, k, ticks: { x: [11, 11.2, 11.4, 11.6].map(v => [v, fmt(v, 1)]), y: [24, 25, 26].map(v => [v, String(v)]) } }), [a] = h.tf([(A - E[1]) / 1000, 0]), [z] = h.tf([(A + E[1]) / 1000, 0]), f = x => 100 * 2 ** ((-x * 1000) / HALF14), p = h.tf([A / 1000, 25]), q = h.tf([D / 1000, 100 * dirty(SHARE, MODERN)]); add('<rect x="' + a + '" y="' + 330 * k + '" width="' + (z - a) + '" height="' + 440 * k + '" fill="' + P.accent + '" fill-opacity=".3"/>', h.axes, curve([11, 11.2, 11.4, 11.6, 11.7].map(x => [x, f(x)]), h.tf, P.main, 5, k), dot(p, P.main, k, 15), dot(q, P.extra, k, 17)); say(e, p[0] / k + 26, p[1] / k - 16, T.real, 32, P.main, 'start'); say(e, q[0] / k + 26, q[1] / k - 14, T.shifted, 32, dark(P.extra), 'start'); });
  faded(e, seg(s, 10, 10.4), () => say(e, 1470, 915, T.never, 36, P.main)); return { A, E, off: A - D };
}
