// A week: the wind comes and goes, the water waits.
import { turbine as mill } from '../../../engine/grid.mjs';
import { hydro } from '../../../engine/plants.mjs';
import { say } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { r1 } from '../../../engine/core.mjs';
import { week, turbine, PIIPARINMAKI, IMATRA } from '../../../engine/physics/turbines.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
const RATE = 18, NEED = 190; export const farm = h => ((turbine(week(h)) / 5.6e6) * PIIPARINMAKI.P) / 1e6, fill = h => Math.max(0, Math.min(IMATRA.P / 1e6, NEED - farm(h))); export const keys = [0, 1.6, 3, 7, 10.4];
const S = [0]; for (let h = 0; h < 168; h += 0.5) S.push(S.at(-1) + 0.5 * (128 - fill(h))); export const store = h => S[Math.round(h * 2)] ?? S.at(-1);   // MWh saved in the lake against a steady 128 MW of inflow

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, h = Math.max(0, Math.min(168, s * RATE)), w = farm(h), q = fill(h), lake = store(h); let ph = 0, an = 0; for (let t = 0; t < h; t += 0.5) { ph += fill(t) * 0.09; an += Math.min(10, week(t)) * 0.006; }
  const H = hydro(P, { x: 380, y: 760, k, drop: 215 + lake / 90, flow: q / 192, phase: ph, turn: ph / 45 }); add(H.svg, mill(P, { x: 800, y: 600, h: 260, k, angle: -an, color: P.accent }), path(P, [[700, 600], [900, 600]], { k, width: 4 })); say(e, H.generator[0], H.generator[1] + 14, 'G', 44, P.ink); say(e, 800, 645, fmt(w, 0) + ' MW', 38, P.accent); say(e, 210, 935, 'Imatra ' + fmt(q, 0) + ' MW', 38, dark(P.extra)); say(e, 190, 470, T.lake, 28, P.accent); say(e, 700, 935, T.invented, 26, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 7], ylim: [0, 250], xlabel: T.days, ylabel: T.powerMW, k, ticks: { x: [0, 1, 2, 3, 4, 5, 6, 7].map(d => [d, String(d)]), y: [100, 200].map(d => [d, String(d)]) } }), xs = []; for (let t = 0; t < h; t += 1) xs.push(t); xs.push(h); const area = (lo, hi, c, op) => '<path d="M' + [...xs.map(t => g.tf([t / 24, hi(t)])), ...xs.slice().reverse().map(t => g.tf([t / 24, lo(t)]))].map(z => r1(z[0]) + ' ' + r1(z[1])).join('L') + 'Z" fill="' + c + '" fill-opacity="' + op + '"/>';
  if (h > 0) add(area(() => 0, farm, P.accent, 0.75), area(farm, t => farm(t) + fill(t), P.extra, 0.55), curve(xs.map(t => [t / 24, farm(t)]), g.tf, P.accent, 4, k)); add(g.axes, dotted([g.tf([0, NEED]), g.tf([7, NEED])], P.main, k, 5)); say(e, 1755, 385, T.need, 28, P.main, 'end'); say(e, 1180, 925, T.blueWind, 30, P.accent, 'start'); say(e, 1755, 925, T.orangeWater, 30, dark(P.extra), 'end'); return { h, w, q, lake, short: Math.max(...Array.from({ length: 169 }, (_, i) => NEED - farm(i) - fill(i))) };
}
