// Moving air: twice the wind, eight times the power.
import { turbine } from '../../../engine/grid.mjs';
import { tube, drift } from '../../../engine/plants.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { V150, wind, mass } from '../../../engine/physics/turbines.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.8, 7.2, 9.6]; const speed = s => 5 + 5 * eio(seg(s, 3, 4.4)), gone = s => { let x = 0; for (let t = 0; t < s; t += 0.02) x += speed(t) * 0.02; return x; };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, v = speed(s), x = gone(Math.max(0, s)), rad = () => 165, Y = 500; const p = q => wind(q, V150.A) / 1e6;
  add(tube(P, { x: 520, y: Y, k, rad, w: 400 }), drift(P, { place: a => 120 + 800 * ((a + x * 0.0275) % 1), y: Y, rad, k, n: 70 }), path(P, [[110, 860], [960, 860]], { k, width: 4 }), turbine(P, { x: 520, y: 860, h: 360, k, angle: -x * 0.085 })); say(e, 230, 300, fmt(v, 0) + ' m/s', 44, P.accent); faded(e, seg(s, 1, 1.5), () => say(e, 500, 925, T.perSecond + ': ' + fmt(Math.round(mass(v, V150.A) / 1000), 0) + ' ' + T.tonnes, 32, P.ink));
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 11], ylim: [0, 12], xlabel: T.windX, ylabel: T.windY, k, ticks: { x: [0, 5, 10].map(q => [q, String(q)]), y: [4, 8, 12].map(q => [q, String(q)]) } }), to = s < 3 ? 5 : v; add(g.axes, curve(Array.from({ length: 61 }, (_, i) => [(to * i) / 60, p((to * i) / 60)]), g.tf, P.main, 6, k)); if (s > 4.6) { add(dotted([g.tf([5, 0]), g.tf([5, p(5)]), g.tf([0, p(5)])], P.accent, k, 4), dotted([g.tf([10, 0]), g.tf([10, p(10)]), g.tf([0, p(10)])], P.accent, k, 4), dot(g.tf([5, p(5)]), P.accent, k, 11)); say(e, 1280, 690, fmt(p(5), 1) + ' MW', 32, P.accent); say(e, 1560, 365, fmt(p(10), 1) + ' MW', 32, P.accent, 'end'); } add(dot(g.tf([v, p(v)]), P.main, k, 13)); faded(e, seg(s, 7.6, 8.2), () => say(e, 1460, 925, 'P = ½ρAv³', 46, P.main)); faded(e, seg(s, 5.4, 6) * (1 - seg(s, 7.4, 7.7)), () => say(e, 1460, 925, '2 × 2 × 2 = 8', 46, P.main)); return { v, p: p(v), ratio: p(10) / p(5), tonnes: mass(v, V150.A) / 1000 };
}
