// The slope of a^x is proportional to its height. For one base the slope equals the height: e = 2.718...
import { plot, curve } from '../../../engine/plot.mjs';
import { lineAt, slopeTriangle, dot } from '../../../engine/board.mjs';
import { eio, seg, lerp } from '../../../engine/core.mjs';
import { slope } from '../../../engine/physics/calculus.mjs';
import { say, rich } from '../../../engine/pair.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.5, 5, 7.6, 10.4];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, a = s < 3 ? lerp(2, 3, eio(seg(s, 0.8, 2.3))) : lerp(3, Math.E, eio(seg(s, 3, 4.6))), x = 1 * eio(seg(s, 5.6, 7.2)) + 0.8 * eio(seg(s, 8.2, 9.8)), f = u => a ** u, y = f(x), m = slope(f, x), xlim = [-1.2, 2.2], ylim = [0, 7.6];
  const g = plot(P, o, { x: 200 * k, y: 270 * k, w: 860 * k, h: 570 * k, xlim, ylim, xlabel: 'x', k, ticks: { x: [[-1, '−1'], [0, '0'], [1, '1'], [2, '2']], y: [[1, '1'], [3, '3'], [6, '6']] } }), pts = Array.from({ length: 121 }, (_, i) => -1.2 + (3.4 * i) / 120).map(u => [u, f(u)]).filter(p => p[1] <= 7.6);
  add(g.axes, curve(pts, g.tf, P.accent, 5, k), lineAt(g.tf, [x, y], m, { xlim, ylim, color: P.main, k }), curve([[x, 0], [x, y]], g.tf, P.extra, 7, k), dot(g.tf([x, y]), P.ink, k));
  rich(e, 1220, 330, ['f(x) = ' + (Math.abs(a - Math.E) < 1e-6 ? 'e' : fmt(a, Math.abs(a - Math.round(a)) < 1e-6 ? 0 : 2)), ['x']], 52, P.accent, 'start'); say(e, 1220, 440, T.height, 34, P.ink, 'start'); say(e, 1220, 505, fmt(y, 2), 52, e.dark(P.extra), 'start'); say(e, 1220, 600, T.slope, 34, P.ink, 'start'); say(e, 1220, 665, fmt(m, 2), 52, P.main, 'start'); say(e, 1220, 760, T.ratio, 34, P.ink, 'start'); say(e, 1220, 830, fmt(m / y, 2), 60, P.ink, 'start');
  return { a, x, y, slope: m, ratio: m / y };
}
