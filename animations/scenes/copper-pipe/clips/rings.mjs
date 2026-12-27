// Close to the magnet: below it the field grows, above it the field fades, and the currents in the pipe fight both changes.
import { arrow } from '../../../engine/plane.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { SET, ring, finalSpeed } from '../../../engine/physics/eddy.mjs';
import { pipe, falling, current } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6.2, 9.2, 12.6]; const Y0 = 300, Y1 = 860, X = 400, R = 150, W = 30, S = 13000, V = finalSpeed(), TOP = Math.max(...Array.from({ length: 80 }, (_, i) => ring(SET, i * 5e-4, V))), RINGS = Array.from({ length: 13 }, (_, i) => Y0 + 28 + 42 * i);

export function draw(e) {
  const { o, P, k, T, s, add, dark } = e, y = 480 + 9 * s, share = seg(s, 1.2, 2.2), low = s < 4.6 ? share : 1, high = seg(s, 4.4, 5.2), at = q => ring(SET, (y - q) / S, V) / TOP, on = q => (q > y ? low : high); pipe(e, { x: X, y0: Y0, y1: Y1, r: R, w: W });
  for (const q of RINGS) current(e, { x: X, y: q, r: R + W / 2, j: at(q) * on(q), half: 'back' }); falling(e, X, y, 2 * SET.L * S * 0.5, 2 * SET.a * S, false); for (const q of RINGS) current(e, { x: X, y: q, r: R + W / 2, j: at(q) * on(q), half: 'front', color: q > y ? P.main : dark(P.extra) }); say(e, X - 72, y - 40, 'N', 44, '#FFFFFF'); say(e, X - 72, y + 62, 'S', 44, '#FFFFFF'); arrow(e, [X - R - 90, y - 50], [X - R - 90, y + 60], P.ink, 9); say(e, X - R - 112, y + 14, 'v', 40, P.ink, 'end');
  faded(e, share, () => { const g = plot(P, o, { x: 700 * k, y: Y0 * k, w: 300 * k, h: (Y1 - Y0) * k, xlim: [-1.15, 1.15], ylim: [Y1, Y0], k, ticks: { x: [[0, '0']], y: [] } }); add(g.axes, '<path d="M' + 850 * k + ' ' + Y0 * k + 'V' + Y1 * k + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + 3 * k + '"/>'); const pts = Array.from({ length: 113 }, (_, i) => Y0 + 5 * i), line = (f, c) => { const q = pts.filter(f).map(v => [at(v), v]); if (q.length > 1) add(curve(q, g.tf, c, 6, k)); }; line(v => v >= y, P.main); if (high > 0) line(v => v <= y, dark(P.extra)); say(e, 850, 928, T.profile, 30, P.ink); });
  const box = (yy, t, c, d) => faded(e, d, () => { say(e, 1130, yy, t[0], 34, c, 'start'); say(e, 1130, yy + 48, t[1], 34, P.ink, 'start'); say(e, 1130, yy + 96, t[2], 34, P.ink, 'start'); }); box(620, T.below, P.main, seg(s, 2, 2.6)); box(370, T.above, dark(P.extra), seg(s, 5, 5.6)); faded(e, seg(s, 7.4, 8), () => { arrow(e, [640, y + 70], [640, y - 110], P.accent, 14); say(e, 640 + 16, y - 80, 'F', 44, P.accent, 'start'); say(e, 1130, 850, T.both, 38, P.accent, 'start'); say(e, 1130, 516, T.poles[0], 30, P.accent, 'start'); say(e, 1130, 766, T.poles[1], 30, P.accent, 'start'); }); faded(e, seg(s, 10.4, 11), () => say(e, 1130, 905, T.lenz, 34, P.ink, 'start')); return { below: Math.sign(ring(SET, -0.01, V)), above: Math.sign(ring(SET, 0.01, V)), peak: TOP };
}
