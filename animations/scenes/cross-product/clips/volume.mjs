// One step further: (a x b) . c is the volume of the box. Leaning keeps it, lying down in the plane makes it zero.
import { camera } from '../../../engine/table3d.mjs';
import { arrow3, box, grid } from '../../../engine/space.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { triple } from '../../../engine/physics/lorentz.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.6, 10];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, lean = eio(seg(s, 1, 2.4)), low = eio(seg(s, 3.2, 4.8)), flat = eio(seg(s, 5.8, 7.4)), a = [4, 0, 0], b = [0, 3, 0], c = [1.8 * lean + 0.8 * flat, 0.9 * lean + 0.6 * flat, 3 - 1.5 * low - 1.5 * flat], V = triple(a, b, c), cam = camera({ az: 26 + 8 * Math.sin(s * 0.55), el: 24, scale: 86 * k, at: [500 * k, 620 * k], centre: [2.2, 1.6] });
  add(grid(P, cam, [-1, 7, -1, 5], { k }), box(P, cam, a, b, c, { k }), arrow3(P, o, cam, [0, 0, 0], a, { color: P.accent, k, label: 'a', off: [0, 40] }), arrow3(P, o, cam, [0, 0, 0], b, { color: P.main, k, label: 'b', off: [-10, 6] }), arrow3(P, o, cam, [0, 0, 0], c, { color: dark(P.extra), k, label: 'c', off: [-22, 8] }));
  const X = 1200; say(e, X, 380, T.base, 32, P.ink, 'start'); say(e, X, 440, '|a × b| = 12', 46, P.accent, 'start'); say(e, X, 540, T.height, 32, P.ink, 'start'); say(e, X, 600, fmt(c[2], 1).replace(/[.,]0$/, ''), 46, dark(P.extra), 'start'); say(e, X, 700, T.volume, 32, P.ink, 'start'); say(e, X, 765, '(a × b) ∙ c = ' + fmt(V, 0), 52, P.main, 'start');
  return { V, h: c[2] };
}
