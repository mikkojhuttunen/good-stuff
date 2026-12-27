// Beyond the core course: a quark cannot be pulled free. The field stores energy until a new pair is born.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { quark, field } from '../../../engine/quarks.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { PULL, force } from '../../../engine/physics/particles.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const Y = 380, C = 700, BREAK = 1.2;   // femtometres at which a new pair is born
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, d = 0.4 + 0.4 * eio(seg(s, 4.4, 6)) + (BREAK - 0.8) * eio(seg(s, 8.6, 10.2)), born = seg(s, 12.8, 13.3), apart = eio(seg(s, 13.3, 14.6)), half = (520 * d) / 2 / 1.0, a = C - half - 60 * apart, b = C + half + 60 * apart; if (!born) { field(e, [a, Y], [b, Y], { waves: Math.round(8), amp: 12, width: 6 }); } else { const m = 30 + (half - 110) * apart; field(e, [a, Y], [C - m, Y], { waves: 4, amp: 12, width: 6 }); field(e, [C + m, Y], [b, Y], { waves: 4, amp: 12, width: 6 }); quark(e, { x: C - m, y: Y, r: 40, kind: 'anti_d', op: born }); quark(e, { x: C + m, y: Y, r: 40, kind: 'd', op: born }); }
  quark(e, { x: a, y: Y, r: 40, kind: 'u' }); quark(e, { x: b, y: Y, r: 40, kind: 'anti_u' }); if (s > 4.2 && !born) { arrow(e, [a - 50, Y], [a - 150, Y], P.main, 11); arrow(e, [b + 50, Y], [b + 150, Y], P.main, 11); } choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.pull, 480, 540);
  faded(e, seg(s, 5.4, 6), () => { say(e, 120, 560, T.force, 34, P.main, 'start'); say(e, 120, 614, fmt(Math.round(force() / 1e4) * 10, 0) + ' 000 N', 46, P.main, 'start'); say(e, 120, 664, T.tonnes, 34, P.ink, 'start'); }); faded(e, seg(s, 8.2, 8.7), () => { const g = plot(P, o, { x: 800 * k, y: 530 * k, w: 500 * k, h: 270 * k, xlim: [0, 1.5], ylim: [0, 1.45], xlabel: T.apart, ylabel: T.stored, k, ticks: { x: [0, 0.5, 1, 1.5].map(v => [v, fmt(v, v % 1 ? 1 : 0)]), y: [0, 0.5, 1].map(v => [v, fmt(v, v % 1 ? 1 : 0)]) } }); add(g.axes, curve([[0, 0], [d, PULL * d]], g.tf, dark(P.extra), 7, k), dot(g.tf([d, PULL * d]), P.main, k, 13)); add(dotted([g.tf([0, 0.938]), g.tf([1.5, 0.938])], P.ink, k, 4)); say(e, g.tf([0.06, 0])[0] / k, g.tf([0, 0.99])[1] / k - 4, T.protonMass, 28, P.ink, 'start'); });
  faded(e, seg(s, 13.6, 14.2), () => say(e, 120, 760, T.born, 36, dark(P.extra), 'start')); faded(e, seg(s, 17, 17.6), () => say(e, 120, 930, T.never, 36, P.accent, 'start')); return { force: force(), energy: PULL * BREAK, d };
}
