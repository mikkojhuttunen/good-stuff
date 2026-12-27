// The charge is carried across in portions. The first is free, the last costs most: each costs voltage times charge.
import { say, faded } from '../../../engine/pair.mjs';
import { strips } from '../../../engine/board.mjs';
import { curve } from '../../../engine/plot.mjs';
import { path } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { seg } from '../../../engine/core.mjs';
import { CAP, portions, energy } from '../../../engine/physics/capenergy.mjs';
import { ball, qu, shape } from '../draw.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const N = 6, keys = [0, 2.75, 7.25, 9.8, 11.8]; const STEP = 1.5, TOP = 420, LOW = 730, X = i => 270 + 88 * i, WIRE = [[220, 730], [130, 730], [130, 420], [220, 420]];   // the charge goes round through the wire

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, t = Math.max(0, s - 0.5), n = Math.min(N, Math.floor(t / STEP)), u = n < N ? seg(t - n * STEP, 0.05, STEP - 0.05) : 0, R = portions(CAP.C, CAP.E, N), U = (n / N) * CAP.E, Q = (n * CAP.C * CAP.E) / N, plate = y => add(path(P, [[220, y], [760, y]], { k, width: 16 }));
  add(path(P, WIRE, { k, width: 7 }), '<circle cx="' + 130 * k + '" cy="' + 655 * k + '" r="' + 36 * k + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>', vector(130 * k, 680 * k, 130 * k, 630 * k, { color: P.ink, k, width: 6, o })); say(e, 204, 666, T.source, 30, P.ink, 'start'); plate(TOP); plate(LOW); for (let i = 0; i < n; i++) add(ball(e, X(i), TOP - 38), ball(e, X(i), LOW + 38, -1)); say(e, 800, TOP + 10, '+', 50, P.main, 'start'); say(e, 800, LOW + 12, '−', 50, P.accent, 'start');
  if (n < N && t > 0) { const l = 490 * u, [x, y] = l < 90 ? [220 - l, LOW] : l < 400 ? [130, LOW - (l - 90)] : [130 + l - 400, TOP]; if (n && l >= 90 && l < 400) add(vector((x + 42) * k, y * k, (x + 42) * k, (y + 16 * U) * k, { color: P.ink, k, width: 7, o })); add(ball(e, x, y)); }
  say(e, 490, 860, T.across + ' ' + fmt(U, 1) + ' V', 40, P.ink); faded(e, n && n < N ? 1 : 0, () => say(e, 490, 915, T.push, 30, P.ink));
  const g = qu(e), list = R.list.slice(0, n).map(r => ({ x: r.x * 1e3, w: r.w * 1e3, y: r.y })), W = list.reduce((a, r) => a + r.w * r.y, 0); if (list.length) add(strips(P, { tf: g.tf, list, k })); add(g.axes); const miss = seg(s, 10.4, 11); faded(e, miss, () => { for (const r of R.list) add(shape(e, [g.tf([r.x * 1e3, r.y]), g.tf([(r.x + r.w) * 1e3, r.y]), g.tf([(r.x + r.w) * 1e3, r.y + CAP.E / N])], P.main, 0.45)); add(curve([[0, 0], [13.5, 9]], g.tf, P.main, 6, k)); }); say(e, 1460, 905, T.work + ' ' + fmt(W, 1) + ' mJ', 44, P.main); faded(e, 1 - miss, () => say(e, 1460, 950, T.each, 28, P.ink)); faded(e, miss, () => say(e, 1460, 952, T.missing + ' ' + fmt((energy(CAP.C, CAP.E) - R.sum) * 1e3, 1) + ' mJ', 34, P.main)); return { n, U, W, Q };
}
