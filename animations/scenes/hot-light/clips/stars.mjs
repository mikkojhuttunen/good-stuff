// Colours of stars: the temperature of the surface can be read from the light.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { disc, rainbow } from '../../../engine/radiator.mjs';
import { spectral, wien, colour, total } from '../../../engine/physics/thermal.mjs';
import { STARS, range } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.6, 8.4, 12]; const AT = [1, 3.8, 6.6], Y = [370, 570, 770];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, C = [P.main, dark(P.extra), P.accent], num = v => String(v).replace(/(\d\d)(\d{3})$/, '$1 $2'); add('<rect x="' + 130 * k + '" y="' + 260 * k + '" width="' + 260 * k + '" height="' + 630 * k + '" rx="' + 16 * k + '" fill="#10172a"/>');
  STARS.forEach((v, i) => { disc(e, { x: 260, y: Y[i], r: 62, color: colour(v) }); say(e, 430, Y[i] - 10, T.names[i], 40, P.ink, 'start'); faded(e, seg(s, AT[i], AT[i] + 0.4), () => { say(e, 430, Y[i] + 45, num(v) + ' K', 40, C[i], 'start'); say(e, 700, Y[i] + 45, T.top3 + ' ' + fmt(wien(v), 2) + ' µm', 36, P.ink, 'start'); }); if (s < AT[i]) say(e, 430, Y[i] + 45, '? K', 40, P.ink, 'start'); });
  const g = plot(P, o, { x: 1190 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 1.6], ylim: [0, 1.2], xlabel: T.micron, ylabel: T.rel, k, ticks: { x: [0, 0.4, 0.8, 1.2, 1.6].map(v => [v, fmt(v, v ? 1 : 0)]), y: [] } }); rainbow(e, g.tf, { y0: 0, y1: 1.2 }); add(g.axes); STARS.forEach((v, i) => { const u = seg(s, AT[i], AT[i] + 1); if (u <= 0) return; const m = spectral(wien(v), v), a = 0.06; add(curve(range(a, a + (1.6 - a) * u).map(l => [l, spectral(l, v) / m]), g.tf, C[i], 6, k, i === 1 ? '' : 'stroke-dasharray="' + (i ? 3 * k + ' ' + 11 * k : 16 * k + ' ' + 9 * k) + '"')); if (u >= 1) add(dot(g.tf([wien(v), 1]), C[i], k, 12)); }); faded(e, seg(s, 9.6, 10), () => say(e, 1470, 915, T.green, 38, P.main)); return { top: STARS.map(wien), ratio: total(STARS[2]) / total(STARS[1]) };
}
