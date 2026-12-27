// The law of Wien: the hotter the body, the shorter the wavelength of the peak.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { disc, rainbow } from '../../../engine/radiator.mjs';
import { spectral, wien, colour } from '../../../engine/physics/thermal.mjs';
import { SUN, step, range } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.6, 11.2]; const ST = [3000, 4000, 5000, SUN], WHEN = [[2.9, 4], [5.3, 6.2], [6.2, 7.2]], AT = [0.8, 4, 6.2, 7.2], M = 1e6;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, Tk = step(s, ST, WHEN), num = v => fmt(v, 0); disc(e, { x: 300, y: 500, r: 110, color: colour(Tk) }); say(e, 300, 730, num(Tk) + ' K', 52, P.ink); say(e, 640, 330, 'T', 38, P.ink); say(e, 860, 330, T.top, 38, P.ink); ST.forEach((v, i) => faded(e, seg(s, AT[i], AT[i] + 0.4), () => { const y = 410 + 75 * i; say(e, 700, y, num(v) + ' K', 40, P.ink, 'end'); say(e, 940, y, fmt(wien(v), 2) + ' µm', 40, P.main, 'end'); }));
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 570 * k, h: 440 * k, xlim: [0, 2.5], ylim: [0, 90], xlabel: T.micron, ylabel: T.densityM, k, ticks: { x: [0, 0.5, 1, 1.5, 2, 2.5].map(v => [v, fmt(v, v % 1 ? 1 : 0)]), y: [0, 40, 80].map(v => [v, String(v)]) } }); rainbow(e, g.tf, { y0: 0, y1: 90 }); add(g.axes); const line = (Tq, c, w, n = 1) => add(curve(range(0.1, 0.1 + 2.4 * n).map(l => [l, spectral(l, Tq) / M]), g.tf, c, w, k)); ST.forEach((v, i) => { if (s > AT[i] + 0.4 && Math.abs(Tk - v) > 1) line(v, P.ink, 3); }); const u = seg(s, 0.8, 1.8), big = seg(s, 1.8, 2.2) * (1 - seg(s, 2.8, 3.1)); faded(e, big, () => { add(curve(range(0.1, 2.5).map(l => [l, 20 * spectral(l, ST[0]) / M]), g.tf, P.main, 4, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); say(e, 1735, 480, T.big, 32, P.main, 'end'); }); if (u > 0) line(Tk, P.main, 7, u); if (u >= 1) add(dotted([g.tf([wien(Tk), 0]), g.tf([wien(Tk), spectral(wien(Tk), Tk) / M])], P.ink, k, 5), dot(g.tf([wien(Tk), spectral(wien(Tk), Tk) / M]), P.main, k, 14)); ST.forEach((v, i) => { if (s > AT[i] + 0.4) add(dot(g.tf([wien(v), spectral(wien(v), v) / M]), P.main, k, 10)); });
  faded(e, seg(s, 8.8, 9.2), () => { say(e, 700, 790, T.product, 38, P.ink); say(e, 1465, 915, 'λ T = 2,9 mm K'.replace(',', fmt(0.5, 1)[1]), 48, P.main); }); return { T: Tk, top: ST.map(wien), product: wien(3000) * 3000 };
}
