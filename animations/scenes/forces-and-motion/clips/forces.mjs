// Which forces act after the push?
import { block, blockDefs } from '../../../engine/bodies.mjs';
import { seg } from '../../../engine/core.mjs';
import { BLOCK, G, slideForce } from '../../../engine/physics/forces.mjs';
import { say, faded, arrow, lane, choices } from '../draw.mjs';
export const spec = { dur: 24, t0: 0.5, slow: 1 };
export const keys = [2.6, 7, 11.6, 16.4, 20.6]; const Y = 560, X = [400, 1060], N = 6.4;
export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, w = BLOCK.m * G, f = slideForce(), c = [P.accent, P.main]; add(blockDefs(c)); lane(e, Y, { x0: 130, x1: 690 }); lane(e, Y, { x0: 780, x1: 1410, rough: true }); X.forEach((x, i) => { add(block(x * k, (Y - (i ? 10 : 2)) * k, 130, c[i], { k })); say(e, x - (i ? 270 : 260), 262, i ? T.rough : T.smooth, 34, c[i], 'start'); say(e, x, Y - 60, '2 kg', 34, P.ink); arrow(e, x + 100, 330, x + 210, 330, P.accent); say(e, x + 226, 342, 'v', 36, P.accent, 'start'); });
  choices(e, seg(s, 0.6, 1.1) * (1 - seg(s, 3.8, 4.2)), T.answers.forces, 420, 720);
  const vertical = seg(s, 4.4, 5), show = i => faded(e, i ? seg(s, 13, 13.6) : vertical, () => { const x = X[i], h = w * N; arrow(e, x - 34, Y + 24, x - 34, Y + 24 + h, dark(P.extra), 10); say(e, x - 66, Y + 24 + h * 0.8, T.weight + ' ' + fmt(w, 1) + ' N', 30, dark(P.extra), 'end'); arrow(e, x + 34, Y - 140, x + 34, Y - 140 - h, P.ink, 10); say(e, x + 6, Y - 160 - h * 0.5, T.support + ' ' + fmt(w, 1) + ' N', 30, P.ink, 'end'); }); show(0); show(1);
  faded(e, seg(s, 9, 9.6), () => say(e, X[0], 830, T.none, 36, P.accent)); faded(e, seg(s, 14.4, 15), () => { const x = X[1]; arrow(e, x - 68, Y - 30, x - 68 - f * 26, Y - 30, P.main, 13); say(e, x - 78, Y - 60, T.friction + ' ' + fmt(f, 1) + ' N', 32, P.main, 'end'); say(e, X[1], 830, T.slows, 36, P.main); }); faded(e, seg(s, 18.6, 19.2), () => say(e, 740, 920, T.law, 44, P.ink)); return { w, f };
}
