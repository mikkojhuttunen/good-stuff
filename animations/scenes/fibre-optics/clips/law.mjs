// The law of refraction: the angles are not proportional, but their sines are.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { angleArc } from '../../../engine/plane.mjs';
import { halfDisc, normal, ray } from '../../../engine/refraction.mjs';
import { reflected } from '../../../engine/physics/optics/snell.mjs';
import { GLASS, refract, polar, steps, D } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 4.7, 7.1, 9.3, 11.8]; const X = 540, Y = 540, STOPS = [20, 40, 60, 80], WHEN = [[3, 4], [5.4, 6.4], [7.8, 8.8]];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, a = steps(s, STOPS, WHEN), b = refract(a, 1, GLASS), known = seg(s, 1, 1.4), moving = WHEN.some(([p, q]) => s > p + 0.02 && s < q - 0.02);
  halfDisc(e, { x: X, y: Y, r: 300 }); normal(e, { x: X, y: Y, up: 270, down: 330 }); ray(e, [polar(X, Y, 330, a, -1, -1), [X, Y]], { width: 10 }); ray(e, [[X, Y], polar(X, Y, 330, a, 1, -1)], { width: 5, op: 0.45, dash: '14 10' }); if (known > 0) ray(e, [[X, Y], polar(X, Y, 330, b, 1, 1)], { width: 10, op: known }); angleArc(e, { x: X, y: Y, r: 120, from: 90, to: 90 + a, color: P.accent }); faded(e, known, () => angleArc(e, { x: X, y: Y, r: 160, from: 270, to: 270 + b, color: dark(P.extra) })); say(e, 125, Y - 24, T.air, 36, P.ink, 'start'); say(e, 125, 860, T.glass, 36, P.ink, 'start');
  say(e, 190, 330, fmt(a, 0) + '°', 40, P.accent); if (known > 0.5) say(e, 900, 760, fmt(b, 1) + '°', 40, dark(P.extra)); else say(e, 900, 760, '?', 44, dark(P.extra));
  const u = seg(s, 9.6, 10.4), box = { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, k }, first = refract(STOPS[0], 1, GLASS) / STOPS[0], g0 = plot(P, o, { ...box, xlim: [0, 90], ylim: [0, 60], xlabel: T.angA, ylabel: T.angB, ticks: { x: [0, 20, 40, 60, 80].map(v => [v, String(v)]), y: [0, 20, 40, 60].map(v => [v, String(v)]) } }), g1 = plot(P, o, { ...box, xlim: [0, 1.1], ylim: [0, 0.88], xlabel: T.sinA, ylabel: T.sinB, ticks: { x: [0, 0.5, 1].map(v => [v, fmt(v, v % 1 ? 1 : 0)]), y: [0, 0.25, 0.5, 0.75].map(v => [v, fmt(v, v % 0.5 ? 2 : v ? 1 : 0)]) } });
  faded(e, 1 - 2 * u, () => { add(g0.axes); faded(e, seg(s, 8.6, 9), () => { add(dotted([g0.tf([0, 0]), g0.tf([88, 88 * first])], P.ink, k, 5), curve(Array.from({ length: 81 }, (_, i) => [i, i ? refract(i, 1, GLASS) : 0]), g0.tf, dark(P.extra), 5, k)); }); }); faded(e, 2 * u - 1, () => add(g1.axes)); faded(e, seg(s, 10.4, 10.8), () => { add(curve([[0, 0], [1, 1 / GLASS]], g1.tf, P.main, 5, k)); say(e, 1460, 915, 'sin α / sin β = ' + fmt(GLASS, 1), 46, P.main); });
  STOPS.forEach((v, i) => { if (known > 0.5 && (i === 0 || s >= WHEN[i - 1][1])) { const w = refract(v, 1, GLASS), p = g0.tf([v, w]), q = g1.tf([Math.sin(v * D), Math.sin(w * D)]); add(dot([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], dark(P.extra), k, 15)); } }); return { a, b, moving, R: reflected(a, 1, GLASS) };
}
