// From glass to air: at the critical angle the way out closes and all the light is reflected.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { angleArc } from '../../../engine/plane.mjs';
import { halfDisc, normal, ray } from '../../../engine/refraction.mjs';
import { reflected, critical } from '../../../engine/physics/optics/snell.mjs';
import { GLASS, refract, polar, steps } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
const X = 540, Y = 540, AC = critical(GLASS, 1), STOPS = [20, 35, AC, 55], WHEN = [[2.8, 4], [5.2, 6.4], [7.8, 9]]; export const keys = [0, 2.2, 4.8, 7.4, 11.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, a = steps(s, STOPS, WHEN), out = refract(a - 1e-9, GLASS, 1), R = reflected(a - 1e-9, GLASS, 1), known = seg(s, 1, 1.4);
  halfDisc(e, { x: X, y: Y, r: 300 }); normal(e, { x: X, y: Y, up: 270, down: 330 }); ray(e, [polar(X, Y, 340, a, -1, 1), [X, Y]], { width: 10 }); if (known > 0) { if (out !== null) ray(e, [[X, Y], polar(X, Y, 330, out, 1, -1)], { width: 4 + 6 * Math.sqrt(1 - R), op: known }); ray(e, [[X, Y], polar(X, Y, 340, a, 1, 1)], { width: 4 + 6 * Math.sqrt(R), op: known * (0.4 + 0.6 * R) }); }
  angleArc(e, { x: X, y: Y, r: 130, from: 270 - a, to: 270, color: P.accent }); say(e, 190, 760, fmt(a, a > 40 && a < 43 ? 1 : 0) + '°', 40, P.accent); if (out !== null && known > 0.5) { angleArc(e, { x: X, y: Y, r: 110, from: 90, to: 90 - out, color: dark(P.extra) }); say(e, 900, 300, fmt(out, 0) + '°', 40, dark(P.extra)); } if (known < 0.5) say(e, 900, 300, '?', 44, dark(P.extra)); if (out === null) say(e, 760, 420, T.none, 38, P.main); say(e, 125, Y - 24, T.air, 36, P.ink, 'start'); say(e, 125, 860, T.glass, 36, P.ink, 'start');
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 90], ylim: [0, 110], xlabel: T.inside, ylabel: T.share, k, ticks: { x: [0, 20, 42, 60, 90].map(v => [v, String(v)]), y: [0, 50, 100].map(v => [v, String(v)]) } }); add(g.axes); const f = v => 100 * reflected(v, GLASS, 1), to = Math.min(90, a + 35 * seg(s, 9.4, 10.6)); if (known > 0.5) { const pts = []; for (let v = 0; v < to; v += v > 40 && v < 42 ? 0.05 : 0.5) pts.push([v, f(v)]); pts.push([to, f(to - 1e-9)]); add(curve(pts, g.tf, P.main, 6, k), dot(g.tf([a, 100 * R]), P.main, k, 14)); } faded(e, seg(s, 10.4, 10.8), () => { add(dotted([g.tf([AC, 0]), g.tf([AC, 100])], P.ink, k, 5)); say(e, 1460, 915, T.limit + ' = 1/' + fmt(1.5, 1), 44, P.main); }); return { a, out, R };
}
