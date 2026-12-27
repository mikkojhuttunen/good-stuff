// The picture shared by the mathematics and the physics: two arrows from one point, their parallelogram and the product as a graph of the angle.
import { vector } from '../../engine/vectors.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { dot, dotted } from '../../engine/board.mjs';
import { page } from '../../engine/magnets.mjs';
import { r1, poly } from '../../engine/core.mjs';
import { say } from '../../engine/pair.mjs';
export function spanned(e, { alpha, a, b, names, sign = 1, at = [430, 610], colors }) {
  const { P, o, k, add } = e, [X, Y] = at, t = (alpha * Math.PI) / 180, bx = b * Math.cos(t), by = -b * Math.sin(t), p = (x, y) => [(X + x) * k, (Y + y) * k], up = Math.sin(t) * sign, [ca, cb] = colors || [P.accent, P.main];
  add('<path d="' + poly([p(0, 0), p(a, 0), p(a + bx, by), p(bx, by)]) + 'Z" fill="' + P.extra + '" fill-opacity=".3" stroke="' + P.extra + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(3 * k) + ' ' + r1(10 * k) + '" stroke-linecap="round"/>');
  if (alpha > 2 && alpha < 358) { const q = 70, big = alpha > 180 ? 1 : 0; add('<path d="M' + p(q, 0).map(r1).join(' ') + 'A' + r1(q * k) + ' ' + r1(q * k) + ' 0 ' + big + ' 0 ' + p(q * Math.cos(t), -q * Math.sin(t)).map(r1).join(' ') + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); const m = t / 2; say(e, X + 108 * Math.cos(m), Y - 108 * Math.sin(m) + 12, 'α', 36, P.ink); }
  add(vector(...p(0, 0), ...p(a, 0), { color: ca, k, width: 10, o }), vector(...p(0, 0), ...p(bx, by), { color: cb, k, width: 10, o })); say(e, X + a + 28, Y + (by > 0 ? -18 : 40), names[0], 42, ca); const flat = Math.abs(Math.sin(t)) < 0.12 && Math.cos(t) > 0; say(e, flat ? X + b * 0.6 : X + bx * 1.13 + (Math.abs(bx) < 60 ? 34 : 0), flat ? Y - 24 - 0.6 * b * Math.sin(t) : Y + by * 1.13 + 14, names[1], 42, cb);
  if (Math.abs(up) > 0.02) add(page({ ...P, accent: P.extra }, o, { pts: [p(0, 0)], k, dir: up > 0 ? 1 : -1, r: 26 }));
}
export function sine(e, { alpha, seen, max, unit, ticks, xlabel, ylabel, sign = 1 }) {
  const { P, o, k, add } = e, g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 380], ylim: [-1.15 * max, 1.15 * max], xlabel, ylabel, k, ticks: { x: [90, 180, 270, 360].map(v => [v, v + '°']), y: ticks } }), f = v => sign * max * Math.sin((v * Math.PI) / 180);
  add(g.axes, dotted([g.tf([0, 0]), g.tf([370, 0])], P.ink, k, 2)); if (seen > 0.5) add(curve(Array.from({ length: 121 }, (_, i) => (seen * i) / 120).map(v => [v, f(v)]), g.tf, P.extra, 5, k)); add(dotted([g.tf([alpha, 0]), g.tf([alpha, f(alpha)])], P.ink, k), dot(g.tf([alpha, f(alpha)]), P.main, k)); return f(alpha) * (unit || 1);
}
