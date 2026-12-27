// Smaller and smaller portions: the steps become a triangle, and its area is Q U / 2.
import { say, faded } from '../../../engine/pair.mjs';
import { strips } from '../../../engine/board.mjs';
import { curve } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { CAP, portions, energy } from '../../../engine/physics/capenergy.mjs';
import { qu, shape } from '../draw.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 5, 7.4, 10.2]; const NS = [6, 12, 24, 48], STEP = 1.3;

export function draw(e) {
  const { P, k, T, s, add, fmt } = e, i = Math.floor(Math.max(0, s) / STEP), done = i >= NS.length - 0.01 + 0 && s > 5.4, n = NS[Math.min(i, NS.length - 1)], R = portions(CAP.C, CAP.E, n), W = energy(CAP.C, CAP.E), g = qu(e, { x: 200, w: 820, h: 500 }), A = g.tf([0, 0]), B = g.tf([13.5, 0]), C = g.tf([13.5, 9]);
  if (done) add(shape(e, [A, B, C], P.lens || P.accent, 0.8)); else add(strips(P, { tf: g.tf, list: R.list.map(r => ({ x: r.x * 1e3, w: r.w * 1e3, y: r.y })), k })); add(g.axes, curve([[0, 0], [13.5, 9]], g.tf, P.main, 6, k)); say(e, 640, 420, 'u = q / C', 40, P.main); faded(e, seg(s, 6.2, 6.8), () => { say(e, B[0] / k + 18, (B[1] + C[1]) / 2 / k + 10, 'U', 42, P.ink, 'start'); say(e, (A[0] + B[0]) / 2 / k, B[1] / k - 22, 'Q', 42, P.ink); });
  say(e, 1460, 400, done ? T.endless : T.portions + ' ' + n, 38, P.ink); say(e, 1460, 480, fmt((done ? W : R.sum) * 1e3, done ? 2 : 1) + ' mJ', 64, P.main); faded(e, seg(s, 6.2, 6.8), () => say(e, 1460, 600, 'E = ½ Q U', 56, P.ink)); faded(e, seg(s, 8.6, 9.2), () => { say(e, 1460, 690, 'Q = C U', 40, P.accent); say(e, 1460, 790, 'E = ½ C U²', 60, P.main); say(e, 1460, 860, T.same, 28, P.ink); }); return { n: done ? Infinity : n, sum: done ? W : R.sum };
}
