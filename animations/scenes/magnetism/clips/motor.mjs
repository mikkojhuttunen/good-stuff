// A motor: a loop in a field turns, and the commutator swaps the current so that it goes on turning.
import { poleShoe, fieldLines } from '../../../engine/magnets.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { torque, torqueMax, sideForce, threeLoops } from '../../../engine/physics/magnetism.mjs';
import { wire, commutator } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.4, 5.4, 8.4, 12.6]; const C = [560, 560], R = 150, DEG = Math.PI / 180, turnAt = s => (60 * eio(seg(s, 1.6, 3.2)) + 30 * eio(seg(s, 3.8, 5.2)) + 60 * eio(seg(s, 6.6, 8.2)) + 210 * eio(seg(s, 9, 11.6))) * DEG;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, a = turnAt(s), ring = seg(s, 5.8, 6.4), flips = Math.floor(a / Math.PI + 0.5 - (ring > 0.5 ? 0 : 1e-6)), dir = flips % 2 ? -1 : 1, F = 105;
  add(poleShoe(P, o, { x: 200 * k, y: C[1] * k, k, w: 130, h: 400, depth: [0, 0], pole: 'N' }), poleShoe(P, o, { x: 920 * k, y: C[1] * k, k, w: 130, h: 400, depth: [0, 0], pole: 'S' })); add(fieldLines(P, o, { lines: [-170, -105, -40, 40, 105, 170].map(y => Array.from({ length: 21 }, (_, i) => [270 + 29 * i, C[1] + y])), tf: ([x, y]) => [x * k, y * k], k, op: 0.45, mark: 0.2 }));
  const p = [C[0] + R * Math.cos(a), C[1] - R * Math.sin(a)], q = [C[0] - R * Math.cos(a), C[1] + R * Math.sin(a)]; add('<path d="M' + p[0] * k + ' ' + p[1] * k + 'L' + q[0] * k + ' ' + q[1] * k + '" stroke="' + P.ink + '" stroke-width="' + 14 * k + '"/><path d="M' + p[0] * k + ' ' + p[1] * k + 'L' + q[0] * k + ' ' + q[1] * k + '" stroke="' + P.extra + '" stroke-width="' + 7 * k + '"/>'); faded(e, ring, () => commutator(e, ...C, a, 40)); for (const [u, v] of [[p, dir], [q, -dir]]) { arrow(e, [u[0], u[1] - v * 34], [u[0], u[1] - v * (34 + F)], P.main, 12); wire(e, ...u, v, 32); } if (Math.abs(p[0] - C[0]) > 40) say(e, p[0] + (p[0] > C[0] ? 30 : -30), p[1] - dir * 90 + 10, 'F', 38, P.main, p[0] > C[0] ? 'start' : 'end'); say(e, C[0], 892, T.angle + ' ' + fmt(a / DEG, 0) + '°', 34, P.ink);
  faded(e, seg(s, 0.9, 1.3), () => say(e, C[0], 942, 'F = N B I l = ' + fmt(sideForce(), 0) + ' N', 36, P.main)); const top = torqueMax() * 1000, g = plot(P, o, { x: 1190 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 370], ylim: [-60, 60], xlabel: T.turnAxis, ylabel: T.torque, k, ticks: { x: [0, 90, 180, 270, 360].map(v => [v, v + '°']), y: [[-50, '−50'], [0, '0'], [50, '50']] } }), run = f => Array.from({ length: 121 }, (_, i) => i * 3).map(d => [d, f(d * DEG)]); add(g.axes, dotted([g.tf([0, 0]), g.tf([370, 0])], P.ink, k, 3));
  faded(e, seg(s, 5.2, 5.6), () => { add(curve(run(x => torque(x, false) * 1000).filter(q => q[0] >= 90), g.tf, P.ink, 4, k, 'stroke-dasharray="' + 11 * k + ' ' + 9 * k + '"')); say(e, g.tf([182, 0])[0] / k, g.tf([0, -57])[1] / k + 6, T.without, 28, P.ink); }); add(curve(run(x => torque(x) * 1000).filter(q => q[0] <= a / DEG + 1e-6).concat([[a / DEG, torque(a) * 1000]]), g.tf, P.main, 6, k), dot(g.tf([a / DEG, torque(a) * 1000]), P.main, k, 14));
  faded(e, seg(s, 6.4, 6.9) * (1 - seg(s, 11, 11.4)), () => say(e, 1480, 915, T.coast, 34, P.ink)); faded(e, seg(s, 11.6, 12.1), () => { add(curve(run(x => threeLoops(x) * top), g.tf, dark(P.extra), 6, k)); say(e, 1480, 915, T.three, 34, dark(P.extra)); }); return { a: a / DEG, M: torque(a) * 1000, top, F: sideForce(), dir };
}
