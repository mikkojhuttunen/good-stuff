// Beyond the core course: eddy brakes, and where F = k v stops being true.
import { arrow } from '../../../engine/plane.mjs';
import { eddyPlate, poleShoe } from '../../../engine/magnets.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { critical, hump, SIGMA } from '../../../engine/physics/eddy.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6.2, 9.2, 12.6]; const WALL = 0.005, VC = critical(SIGMA.aluminium, WALL);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, v = s < 9.8 ? 0.35 * VC * seg(s, 1.2, 2.8) + 0.65 * VC * seg(s, 3.8, 5.6) + 2.6 * VC * seg(s, 6.8, 8.8) : 3.6 * VC * (1 - seg(s, 9.8, 11.8)), F = hump(v, VC), X = 540, Y = 620, shift = (40 * Math.max(0, s)) % 80; add('<path d="M' + 130 * k + ' ' + (Y + 30) * k + 'L' + 250 * k + ' ' + (Y - 40) * k + 'H' + 1000 * k + 'L' + 880 * k + ' ' + (Y + 30) * k + 'Z" fill="' + P.ink + '" fill-opacity=".18" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-linejoin="round"/><rect x="' + 130 * k + '" y="' + (Y + 30) * k + '" width="' + 750 * k + '" height="' + 26 * k + '" fill="' + P.ink + '" fill-opacity=".4" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>');
  if (F > 0.03) for (const [dx, d] of [[-85, -1], [85, 1]]) { const r = 74, ry = 24, w = 3 + 7 * F, x = X + dx, y = Y - 4; add('<ellipse cx="' + x * k + '" cy="' + y * k + '" rx="' + r * k + '" ry="' + ry * k + '" fill="none" stroke="' + P.main + '" stroke-width="' + w * k + '"/><path d="M' + (x + d * 18) * k + ' ' + (y + ry) * k + 'l' + -d * 26 * k + ' ' + -15 * k + 'v' + 30 * k + 'Z" fill="' + P.main + '"/>'); }
  add(poleShoe(P, o, { x: X * k, y: 465 * k, k, w: 200, h: 150, depth: [60, -36], pole: 'N' })); if (v > 0.02 * VC) { arrow(e, [X + 180, 430], [X + 180 + 60 + 55 * (v / VC), 430], P.ink, 11); say(e, X + 184, 398, 'v', 40, P.ink, 'start'); } if (F > 0.03) { arrow(e, [X - 125, 470], [X - 125 - 220 * F, 470], P.main, 14); say(e, X - 140, 430, 'F', 42, P.main, 'end'); } say(e, X, 305, T.brakeMagnet, 32, P.ink); say(e, X, 735, T.rail, 32, P.ink); say(e, X, 835, T.speed + ' ' + fmt(v, 0) + ' m/s', 42, dark(P.extra));
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 4 * VC], ylim: [0, 1.25], xlabel: T.speedMs, ylabel: T.brakeForce, k, ticks: { x: [0, 10, 20, 30].map(q => [q, String(q)]), y: [[0, '0'], [1, '100']] } }), top = s < 9.8 ? v : 3.6 * VC; add(g.axes); faded(e, seg(s, 1.2, 1.6), () => { add(curve([[0, 0], [0.6 * VC, 1.2]], g.tf, P.ink, 4, k, 'stroke-dasharray="' + 11 * k + ' ' + 9 * k + '"')); say(e, g.tf([0.64 * VC, 0])[0] / k, g.tf([0, 1.17])[1] / k, 'F = k v', 32, P.ink, 'start'); }); if (top > 0) add(curve(Array.from({ length: 91 }, (_, i) => (top * i) / 90).map(q => [q, hump(q, VC)]), g.tf, P.main, 6, k)); add(dot(g.tf([v, F]), P.main, k, 14)); faded(e, seg(s, 5.6, 6), () => { add(dotted([g.tf([VC, 0]), g.tf([VC, 1])], P.ink, k, 4)); }); faded(e, seg(s, 11.4, 11.9), () => say(e, 1480, 915, T.stop, 36, P.main)); faded(e, seg(s, 8.4, 8.9) * (1 - seg(s, 10.8, 11.2)), () => say(e, 1480, 915, T.shield, 34, P.ink)); return { v, F, VC };
}
