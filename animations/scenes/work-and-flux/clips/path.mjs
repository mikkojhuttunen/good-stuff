// Beyond the core: a winding path is cut into small steps, and the dot products are added.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { STRAIGHT, WAVY, RUNS, LENGTHS, STEPS, FR, H, W } from '../setup.mjs';

export const spec = { dur: 15.5, t0: 0.5, slow: 1 };
export const keys = [0.4, 3.6, 7.2, 9.8, 13.6]; const PX = 82, at = ([x, y]) => [150 + PX * x, 800 - PX * y];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, minus = v => fmt(v, 0).replace('-', '−'), u = [eio(seg(s, 0.8, 3.2)), eio(seg(s, 4.8, 8.6))], C = [P.accent, P.main], top = at([W, H]); add('<path d="M' + at([0, 0]).map(v => v * k).join(' ') + 'H' + top[0] * k + 'V' + top[1] * k + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".4" stroke-width="' + 3 * k + '"/>'); say(e, top[0] + 18, (at([0, 0])[1] + top[1]) / 2 + 10, H + ' m', 34, P.ink, 'start');
  [STRAIGHT, WAVY].forEach((p, j) => { if (j && s < 4.4) return; const pts = p.map(at), i = Math.round(u[j] * STEPS), dash = j ? '' : ' stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"'; add('<path d="M' + pts.map(q => (q[0] * k).toFixed(1) + ' ' + (q[1] * k).toFixed(1)).join('L') + '" fill="none" stroke="' + C[j] + '" stroke-opacity=".45" stroke-width="' + 4 * k + '"' + dash + '/>'); for (let q = 0; q + 25 <= i; q += 25) arrow(e, pts[q], pts[q + 25], C[j], 7); const on = j ? s < 9.2 : s < 4.4; if (on) { add('<circle cx="' + pts[i][0] * k + '" cy="' + pts[i][1] * k + '" r="' + 18 * k + '" fill="' + C[j] + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); arrow(e, pts[i], [pts[i][0], pts[i][1] + 120], dark(P.extra), 9); say(e, pts[i][0] + 18, pts[i][1] + 112, 'mg', 32, dark(P.extra), 'start'); } });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 14.5], ylim: [-3200, 100], xlabel: T.length, ylabel: T.workG, k, ticks: { x: [0, 5, 10].map(v => [v, String(v)]), y: [0, -1000, -2000, -3000].map(v => [v, String(v).replace('-', '−')]) } }); add(g.axes); RUNS.forEach((r, j) => { const i = Math.round(u[j] * STEPS); if (j && s < 4.4) return; add(curve(r.slice(0, i + 1).filter((_, q) => q % 4 === 0 || q === i).map(q => [q.L, q.W]), g.tf, C[j], 6, k, j ? '' : 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"'), dot(g.tf([r[i].L, r[i].W]), C[j], k, 14)); });
  faded(e, seg(s, 8.6, 9), () => say(e, 1470, 905, T.both + ' ' + minus(RUNS[1][STEPS].W) + ' J', 36, P.ink)); faded(e, seg(s, 10.6, 11), () => { say(e, 150, 880, T.rub, 32, dark(P.extra), 'start'); LENGTHS.forEach((L, j) => say(e, 150 + 400 * j, 935, fmt(L, 1) + ' m: ' + minus(-FR * L) + ' J', 34, C[j], 'start')); say(e, 1470, 955, T.integral, 32, P.main); }); return { W: RUNS.map(r => r[STEPS].W), L: LENGTHS, R: LENGTHS.map(L => -FR * L) };
}
