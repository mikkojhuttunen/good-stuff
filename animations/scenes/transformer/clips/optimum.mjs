// Beyond the core course: why not a million volts everywhere? One cost falls, another rises, and the sum has a lowest point.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { pylon } from '../../../engine/grid.mjs';
import { costs, best, flat } from '../../../engine/physics/transmission.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [1.6, 4, 6.4, 9.2, 12.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 860 * k, h: 480 * k, xlim: [0, 600], ylim: [0, 2.6], xlabel: T.kv, ylabel: T.cost, k, ticks: { x: [0, 110, 220, 400].map(v => [v, String(v)]), y: [] } }), line = (P0, key, share, c, w, d = '') => { const from = 20, end = from + (600 - from) * share, pts = Array.from({ length: 200 }, (_, i) => from + ((600 - from) * i) / 199).filter(u => u <= end + 1e-9 && costs({ P: P0 }, u)[key] <= 2.6); if (pts.length > 1) add(curve(pts.map(u => [u, costs({ P: P0 }, u)[key]]), g.tf, c, w, k, d ? 'stroke-dasharray="' + d.split(' ').map(v => v * k).join(' ') + '"' : '')); }; add(g.axes); const range = flat({ P: 800 });
  faded(e, 1 - 0.7 * seg(s, 7.2, 8), () => { line(100, 'loss', seg(s, 0.2, 1.4), P.main, 5, '16 9'); line(100, 'build', seg(s, 2.4, 3.6), P.accent, 5, '3 11'); }); line(100, 'sum', seg(s, 4.8, 6), P.ink, 7); const low = (P0, c) => { const U = best({ P: P0 }), v = costs({ P: P0 }, U).sum; add(dotted([g.tf([U, 0]), g.tf([U, v])], c, k, 5), dot(g.tf([U, v]), c, k, 16)); }; faded(e, seg(s, 5.8, 6.2), () => low(100, P.ink)); line(800, 'sum', seg(s, 7.2, 8.6), dark(P.extra), 7); faded(e, seg(s, 8.6, 9), () => { low(800, dark(P.extra)); add(curve(range.map(u => [u, 0]), g.tf, dark(P.extra), 16, k)); });
  const X = 1200, row = (y, share, a, c) => faded(e, share, () => say(e, X, y, a, 36, c, 'start')); row(380, seg(s, 0.6, 1), T.lossC, P.main); row(440, seg(s, 2.8, 3.2), T.buildC, P.accent); row(530, seg(s, 5.6, 6), T.sum100, P.ink); row(590, seg(s, 8.4, 8.8), T.sum800, dark(P.extra)); faded(e, seg(s, 5.6, 6), () => add(pylon(P, { x: 1330, y: 860, h: 130, k }))); faded(e, seg(s, 8.4, 8.8), () => add(pylon(P, { x: 1600, y: 860, h: 235, k }))); faded(e, seg(s, 10.4, 10.8), () => { say(e, 1500, 915, T.slope, 34, P.main); say(e, 1500, 960, T.model, 28, P.ink); }); return { best: [best({ P: 100 }), best({ P: 800 })], range };
}
