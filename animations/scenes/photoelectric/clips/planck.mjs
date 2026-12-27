// The constant of Planck from five measurements: the line that misses them least.
import { say, faded, rich } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { colourOf } from '../../../engine/levels.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { H, METALS, measured, fit, sum, slopeError, kinetic } from '../../../engine/physics/photoelectric.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [1.4, 3.6, 6.2, 8.6, 11.4]; const M = measured(), F = fit(M), G = { slope: 0.0024, cut: -0.95 }, JS = v => v * 1602.176634, sci = (e, x, y, a, c) => rich(e, x, y, [a + ' × 10', ['−34'], ' Js'], 40, c, 'start');   // eV per THz to 1e-34 Js

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 230 * k, y: 330 * k, w: 800 * k, h: 500 * k, xlim: [480, 860], ylim: [0, 1.6], xlabel: T.freq, ylabel: T.stop, k, ticks: { x: [500, 600, 700, 800].map(v => [v, String(v)]), y: [0, 0.5, 1, 1.5].map(v => [v, fmt(v, 1)]) } }), u = eio(seg(s, 4.2, 5.6)), m = G.slope + (F.slope - G.slope) * u, b = G.cut + (F.cut - G.cut) * u, on = seg(s, 2, 2.5), miss = sum(M, m, b); add(g.axes);
  faded(e, on, () => { const a = Math.max(480, -b / m); add(curve([[a, m * a + b], [860, m * 860 + b]], g.tf, P.accent, 6, k)); for (const q of M) add(path(P, [g.tf([q.f, q.U]), g.tf([q.f, m * q.f + b])].map(v => [v[0] / k, v[1] / k]), { k, width: 7, color: P.main })); }); M.forEach((q, i) => faded(e, seg(s, 0.2 * i, 0.2 * i + 0.3), () => { add(dot(g.tf([q.f, q.U]), dark(colourOf(P, q.nm)), k, 13)); const p = g.tf([q.f, q.U]); const low = q.U < 0.4; say(e, p[0] / k + (low ? 24 : -22), p[1] / k + (low ? 10 : -16), q.nm + ' nm', 28, dark(colourOf(P, q.nm)), low ? 'start' : 'end'); }));
  const X = 1140; say(e, X, 380, T.lamp, 32, P.ink, 'start'); say(e, X, 420, T.invented, 28, P.ink, 'start'); faded(e, on, () => { say(e, X, 510, T.misses, 32, P.ink, 'start'); say(e, 1800, 510, fmt(miss, 3) + ' V²', 42, P.main, 'end'); }); faded(e, seg(s, 7, 7.5), () => { say(e, X, 610, T.slope, 32, P.ink, 'start'); sci(e, X, 672, 'h = (' + fmt(JS(F.slope), 1) + ' ± ' + fmt(JS(slopeError(M)), 1) + ')', P.main); sci(e, X, 735, T.table + ' ' + fmt(JS(H), 2), P.ink); });
  faded(e, seg(s, 9.6, 10.2), () => { say(e, X, 830, T.cut[0], 30, P.ink, 'start'); say(e, X, 872, T.cut[1], 30, P.ink, 'start'); }); return { miss, h: JS(F.slope), err: JS(slopeError(M)), W: METALS.cesium, off: kinetic(365, METALS.cesium) - M[4].U };
}
