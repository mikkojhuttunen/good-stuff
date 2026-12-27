// Add a round halo of matter that does not shine: the curve goes through the points.
import { galaxy, haze } from '../../../engine/galaxies.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { inside } from '../../../engine/physics/galaxies.mjs';
import { NGC3198 as N, graph, line, points, C, SC, EDGE } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.8, 7, 9.4]; const RATE = 60;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, h = seg(s, 0.8, 2); if (h > 0) add('<g opacity="' + h.toFixed(2) + '">' + haze(P, { x: C[0], y: C[1], r: EDGE * SC + 25, k, color: P.ink, op: 0.55 }) + '</g>'); add(galaxy(P, { x: C[0], y: C[1], scale: SC, k, speed: N.total, t: Math.max(0, s) * RATE })); faded(e, h, () => say(e, C[0], 950, T.haloName, 32, P.ink));
  const g = graph(e), a = EDGE * seg(s, 1.2, 2.3), b = EDGE * seg(s, 2.8, 4.6); line(e, g, N.visible, EDGE, dark(P.extra), { width: 4, dash: '14 9' }); line(e, g, N.dark.speed, a, P.ink, { width: 4, dash: '3 10' }); line(e, g, N.total, b, P.accent, { width: 6 }); points(e, g, EDGE, P.main);
  say(e, 1740, 650, T.visibleName, 28, dark(P.extra), 'end'); if (a > 40) say(e, 1335, 640, T.darkName, 28, P.ink, 'start'); if (b > 40) say(e, 1740, 350, T.sum, 30, P.accent, 'end'); const all = inside(N.data.at(-1)[1], EDGE), seen = N.visibleMass(EDGE); faded(e, seg(s, 5.2, 5.8), () => { say(e, 1180, 905, T.needed + ': ' + fmt(all / 1e9, 0) + ' ' + T.suns, 32, P.main, 'start'); say(e, 1180, 950, T.seen + ': ' + fmt(seen / 1e9, 0) + ' ' + T.suns, 32, dark(P.extra), 'start'); }); return { all, seen, ratio: all / seen };
}
