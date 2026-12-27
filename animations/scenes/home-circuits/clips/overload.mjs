// Three devices on one extension cord: the currents add up.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { dotted } from '../../../engine/board.mjs';
import { stack, baseline } from '../../../engine/bars.mjs';
import { drawPart } from '../../../engine/circuit.mjs';
import { LOADS, FUSE, total } from '../../../engine/physics/safety.mjs';
import { stroke, box, disc, soft, choices, DEVICE } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const X = [390, 610, 830], Y = 540, ON = [4.6, 9, 13], LONG = 17.2, K = 22;
export function draw(e) {
  const { P, o, k, T, s, add, fmt, dark } = e, warm = seg(s, LONG, LONG + 1.6), share = ON.map(t => seg(s, t, t + 0.8)), I = LOADS.reduce((a, d, i) => a + d.I * share[i], 0), c = [P.accent, P.extra, P.main];
  box(e, 120, 420, 120, 190, soft(P, P.ink, 0.06)); add(drawPart(P, o, 'fuse', { x: 180 * k, y: 490 * k, k: 0.9 * k, look: 'picture', lead: 40 })); say(e, 180, 580, FUSE + ' A', 34, P.ink); say(e, 180, 396, T.fuse, 32, P.ink); if (warm > 0) stroke(e, [[180, 610], [180, 640], [320, 640]], P.main, 30, 'stroke-opacity="' + (0.35 * warm).toFixed(2) + '"'); stroke(e, [[180, 610], [180, 640], [320, 640]], warm > 0.5 ? P.main : P.ink, 9); box(e, 320, 616, 600, 48, soft(P, P.ink, 0.05), 14);
  LOADS.forEach((d, i) => { const live = share[i] > 0.5, plug = seg(s, ON[i] - 0.8, ON[i]); DEVICE[d.name](e, X[i], Y, live); disc(e, X[i] + 26, 640, 15, soft(P, P.ink, 0.25), 3); if (plug > 0) stroke(e, [[X[i] + 26, Y], [X[i] + 26, Y + 96 * plug]], P.ink, 7); say(e, X[i], 346, T[d.name], 32, i === 1 ? dark(c[i]) : c[i]); say(e, X[i], 382, d.W + ' W', 30, P.ink); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.overload, 330, 740); faded(e, seg(s, 3.8, 4.3), () => { say(e, 120, 750, T.formula, 34, P.ink, 'start'); LOADS.forEach((d, i) => faded(e, seg(s, ON[i], ON[i] + 0.5), () => say(e, 120, 802 + 46 * i, d.W + ' W / 230 V = ' + fmt(d.I, 1) + ' A', 32, i === 1 ? dark(c[i]) : c[i], 'start'))); const y0 = 800, x = 1130; add(stack(x * k, y0 * k, 150 * k, LOADS.map((d, i) => ({ v: d.I * share[i], fill: c[i], edge: P.ink, op: 0.75 })), K, k), baseline(P, 1080 * k, 1330 * k, y0 * k, k), dotted([[1060 * k, (y0 - FUSE * K) * k], [1350 * k, (y0 - FUSE * K) * k]], P.main, k, 6)); say(e, 1366, y0 - FUSE * K + 11, '16 A', 34, P.main, 'start'); say(e, x + 75, y0 - I * K - 18, fmt(I, 1) + ' A', 40, P.ink); });
  faded(e, seg(s, LONG, LONG + 0.5), () => { say(e, 568, 802, fmt(I, 1) + ' A / 16 A = ' + fmt(I / FUSE, 1), 34, P.main, 'start'); say(e, 568, 852, T.slowFuse, 32, P.main, 'start'); }); return { I, over: I / FUSE };
}
