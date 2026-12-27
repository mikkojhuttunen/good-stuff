// Two sources in water, from above. Lines of calm where the waves arrive in opposite phase.
import { plot, curve } from '../../../engine/plot.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { dotted, dot } from '../../../engine/board.mjs';
import { pathGap, together } from '../../../engine/physics/superposition.mjs';
import { raster, path, spot, LONG } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.4, 5.8, 8.8, 12.6]; const BOX = { x: 120, y: 262, w: 900, h: 620 }, LW = 80, TT = 1.25, S1 = [180, 452], S2 = [180, 692], K = (2 * Math.PI) / LW;
// Point on the curve where the distances differ by g wavelengths, at the page x.
const on = (g, x) => { let a = 0, b = 1200; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (pathGap([x, 572 - m], S2, S1) < g * LW) a = m; else b = m; } return [x, 572 - a]; }, A = on(1, 700), B = on(0.5, 700);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, b = seg(s, 1.6, 2.4), w = (2 * Math.PI) / TT, wave = (r, a) => a * Math.cos(K * r - w * s) * Math.min(1, 9 / Math.sqrt(r + 40)), f = (x, y) => 0.5 + 0.32 * (wave(Math.hypot(x - S1[0], y - S1[1]), 1) + wave(Math.hypot(x - S2[0], y - S2[1]), b)); raster(e, BOX, f, mix(P.accent, '#000000', 0.75), mix(P.accent, P.ground, 0.12)); spot(e, ...S1, P.main, 11); if (b > 0) faded(e, b, () => spot(e, ...S2, P.main, 11));
  faded(e, seg(s, 4.4, 5), () => { for (const g of [0.5, 1.5]) for (const m of [1, -1]) { const pts = Array.from({ length: 42 }, (_, i) => on(g, 180 + 20 * i)).map(([x, y]) => [x, 572 + m * (y - 572)]).filter(p => p[1] > BOX.y + 4 && p[1] < BOX.y + BOX.h - 4); path(e, pts, P.ground, 7); path(e, pts, P.main, 4, LONG(k)); } });
  const second = s >= 10, pt = second ? B : A, show = seg(s, 6.6, 7.1) * (second ? seg(s, 10, 10.4) : 1 - seg(s, 9.6, 10)); faded(e, show, () => { for (const [q, c] of [[S1, P.ground], [S2, P.ground]]) path(e, [q, pt], c, 5); spot(e, ...pt, P.extra, 14); }); const r = [S1, S2].map(q => Math.hypot(pt[0] - q[0], pt[1] - q[1]) / LW);
  if (s < 6.6) faded(e, 1 - seg(s, 6.2, 6.6), () => { say(e, 1090, 420, b < 0.5 ? T.one : T.two, 40, P.ink, 'start'); faded(e, seg(s, 4.6, 5.1), () => { say(e, 1090, 500, T.calm[0], 36, P.main, 'start'); say(e, 1090, 548, T.calm[1], 36, P.main, 'start'); }); });
  faded(e, show, () => { const g = plot(P, o, { x: 1200 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [0, 2.6], ylim: [-2.3, 2.3], xlabel: T.time, ylabel: T.height, k, ticks: { x: [], y: [[-2, '−2'], [0, '0'], [2, '2']] } }), run = h => Array.from({ length: 131 }, (_, i) => i / 50).map(t => [t, h(t)]), y = i => t => Math.cos(2 * Math.PI * (r[i] - t - s / TT)), sum = t => y(0)(t) + y(1)(t); add(g.axes, dotted([g.tf([0, 0]), g.tf([2.6, 0])], P.ink, k, 3), curve(run(y(0)), g.tf, P.accent, 5, k), curve(run(y(1)), g.tf, dark(P.extra), 5, k, LONG(k)), curve(run(sum), g.tf, P.main, 8, k)); say(e, 1480, 300, T.gap + ' ' + fmt(Math.abs(r[1] - r[0]), 1) + ' ' + T.wavelengths, 38, P.ink); say(e, 1480, 880, second ? T.cancel : T.add, 38, P.main); say(e, 1480, 926, T.sumLine, 30, P.ink); });
  return { gapA: pathGap(A, S2, S1) / LW, gapB: pathGap(B, S2, S1) / LW, sumA: together(pathGap(A, S2, S1), LW), sumB: together(pathGap(B, S2, S1), LW) };
}
