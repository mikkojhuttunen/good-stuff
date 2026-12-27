// A long lever lifts one wheel of a car. The hand saves force and pays with distance.
import { car } from '../../../engine/car.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { JACK, handForce, G } from '../../../engine/physics/statics.mjs';
import { person, beam, pivot, ground, rot, span } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6, 9.4, 12.6]; const F = handForce(), DROP = 0.5, LIFT = (DROP * JACK.short) / JACK.long, C = [560, 720], SH = 62, LG = 620, UP = 0.25;

export function draw(e) {
  const { P, o, k, T, s, add, fmt, dark } = e, u = eio(seg(s, 7, 9)), a = UP * (1 - u), at = (x, y = 0) => rot([C[0] + x, C[1] - y], a, C), tip = at(-SH), hand = at(LG), rise = Math.max(0, (at(-SH)[1] - rot([C[0] - SH, C[1]], UP, C)[1]) * -1); ground(e, 110, 1230, 800); add('<g transform="rotate(' + (-rise * 0.22).toFixed(2) + ' ' + 260 * k + ' ' + 800 * k + ')">' + car(P, o, { x: 350 * k, y: 800 * k, k: 1.18 * k, size: 'medium' }) + '</g>'); pivot(e, C[0], C[1] + 6, 74); beam(e, tip, hand, 15, dark(P.extra)); person(e, 1190, 800, { h: 300, color: P.accent, hand });
  arrow(e, [hand[0] - 40, hand[1] - 120], [hand[0] - 40, hand[1] - 24], P.accent, 11); say(e, hand[0] - 62, hand[1] - 80, 'F', 40, P.accent, 'end'); faded(e, seg(s, 1.4, 1.8), () => { arrow(e, [tip[0], tip[1] - 170], [tip[0], tip[1] - 6], P.ground, 25); arrow(e, [tip[0], tip[1] - 166], [tip[0], tip[1] - 10], P.main, 13); say(e, tip[0], tip[1] - 186, JACK.load + ' N', 38, P.main); });
  faded(e, seg(s, 2, 2.5), () => { span(e, C[0] - SH, C[0] - 3, 936, P.main); span(e, C[0] + 3, C[0] + LG, 936, P.accent); say(e, C[0] - SH - 14, 966, '20 cm', 30, P.main, 'end'); say(e, C[0] + LG - 90, 910, '2 m', 34, P.accent); });
  faded(e, seg(s, 4, 4.5), () => { arrow(e, [C[0], 912], [C[0], 806], dark(P.extra), 12); say(e, C[0] + 22, 884, T.support + ' ' + fmt(JACK.load + F, 0) + ' N', 32, dark(P.extra), 'start'); say(e, 1330, 380, T.balance, 34, P.ink, 'start'); say(e, 1330, 436, 'F × 2 m = 3500 N × ' + fmt(0.2, 1) + ' m', 34, P.ink, 'start'); say(e, 1330, 500, 'F = ' + fmt(F, 0) + ' N', 50, P.accent, 'start'); say(e, 1330, 550, T.like + ' ' + fmt(F / G, 0) + ' kg', 32, P.ink, 'start'); }); faded(e, seg(s, 8.6, 9.1), () => { say(e, 1330, 640, T.handWay + ' 50 cm', 34, P.accent, 'start'); say(e, 1330, 690, T.carWay + ' ' + fmt(LIFT * 100, 0) + ' cm', 34, P.main, 'start'); }); faded(e, seg(s, 10.8, 11.3), () => { say(e, 1330, 780, T.work, 34, P.ink, 'start'); say(e, 1330, 832, '350 N × ' + fmt(0.5, 1) + ' m = ' + fmt(F * DROP, 0) + ' J', 34, P.accent, 'start'); say(e, 1330, 882, '3500 N × ' + fmt(0.05, 2) + ' m = ' + fmt(JACK.load * LIFT, 0) + ' J', 34, P.main, 'start'); }); return { F, both: JACK.load + F, kg: F / G, LIFT, W: F * DROP, W2: JACK.load * LIFT };
}
