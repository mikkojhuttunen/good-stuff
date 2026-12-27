// Nuclei as coins: in each half-life every nucleus has an even chance.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { crowd } from '../../../engine/ballboard.mjs';
import { deviation } from '../../../engine/physics/chance.mjs';
import { RUNS, N0, alive } from '../setup.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 3.6, 6.2, 8.6, 11.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = seg(s, 1, 3.4) + seg(s, 4, 5.8) + 2 * seg(s, 6.6, 8.2), n = alive(0, t); crowd(e, { x: 330, y: 300, cols: 10, gap: 46, r: 17, list: RUNS[0].map(v => (v > t ? 1 : 0)), color: P.main }); const from = t > 2 ? 2 : t > 1 ? 1 : 0; faded(e, 0.8, () => { RUNS[0].forEach((v, i) => { if (v <= t && v > from) add('<circle cx="' + (330 + (i % 10) * 46) * k + '" cy="' + (300 + Math.floor(i / 10) * 46) * k + '" r="' + 13 * k + '" fill="' + P.extra + '" fill-opacity=".75"/>'); }); }); if (t > 0) say(e, 540, 945, T.fresh, 30, dark(P.extra)); say(e, 540, 815, T.timeIs + ' ' + fmt(t, 1) + ' ' + T.halves, 38, P.ink); say(e, 540, 882, n + ' ' + T.left, 48, P.main);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 4], ylim: [0, 105], xlabel: T.time, ylabel: T.nuclei, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [0, 25, 50, 100].map(v => [v, String(v)]) } }), step = (run, end) => { const pts = [[0, N0]]; let c = N0; for (const v of [...RUNS[run]].sort((a, b) => a - b)) { if (v > end) break; pts.push([v, c], [v, --c]); } pts.push([end, c]); return pts; }; add(g.axes); faded(e, seg(s, 9, 9.6), () => { for (let r = 1; r < 13; r++) add(curve(step(r, 4), g.tf, P.ink, 1.8, k, 'stroke-opacity=".45"')); }); if (t > 0) add(curve(step(0, t), g.tf, P.main, 5, k)); faded(e, seg(s, 9.8, 10.2), () => { add(curve(Array.from({ length: 81 }, (_, i) => i / 20).map(x => [x, N0 * 2 ** -x]), g.tf, P.accent, 6, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); say(e, 1740, 400, T.law, 34, P.accent, 'end'); }); faded(e, seg(s, 5.4, 5.8), () => say(e, 1460, 915, T.even, 36, P.main)); return { n, after: [1, 2, 4].map(v => alive(0, v)), others: RUNS.map((_, i) => alive(i, 1)), d: deviation(100) };
}
