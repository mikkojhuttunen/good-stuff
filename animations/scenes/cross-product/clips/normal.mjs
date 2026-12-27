// a x b stands straight up from the plane of a and b. In the other order it points down.
import { camera } from '../../../engine/table3d.mjs';
import { arrow3, face, grid } from '../../../engine/space.mjs';
import { eio, seg, poly, r1 } from '../../../engine/core.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { say } from '../../../engine/pair.mjs';
import { cross, dot3 } from '../../../engine/physics/lorentz.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.8, 7.4, 10]; const H = 0.3;   // picture: the product is drawn at 0.3 of its length

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, turn = 60 - 40 * eio(seg(s, 3, 4.4)) + 40 * eio(seg(s, 5.2, 6)), t = (turn * Math.PI) / 180, a = [4, 0, 0], b = [3 * Math.cos(t), 3 * Math.sin(t), 0], flip = eio(seg(s, 6, 7.2)), n = cross(a, b), show = eio(seg(s, 0.8, 2.2)), z = n[2] * show * (1 - 2 * flip), cam = camera({ az: 4 + 6 * Math.sin(s * 0.55), el: 24, scale: 88 * k, at: [500 * k, 600 * k], centre: [1.6, 1] });
  const up = z >= 0, arrow = arrow3(P, o, cam, [0, 0, 0], [0, 0, z * H], { color: dark(P.extra), k, width: 11, label: show > 0.6 && Math.abs(z) > 1.5 ? (flip > 0.5 ? 'b × a' : 'a × b') : '', off: [22, up ? 6 : 22] }), plane = grid(P, cam, [-1, 5, -1, 4], { k }) + face(cam, [[0, 0, 0], a, [a[0] + b[0], b[1], 0], b], { fill: P.extra, op: 0.35 });
  const N = 16, way = q => { const w = t * (0.12 + 0.76 * q), r = 1.7; return cam.p([r * Math.cos(w), r * Math.sin(w), 0]); }, bow = Array.from({ length: N + 1 }, (_, i) => way(flip > 0.5 ? 1 - i / N : i / N)), m1 = bow.at(-3), m2 = bow.at(-1), sweep = show > 0.6 ? '<path d="' + poly(bow.slice(0, -2)) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '"/>' + vector(m1[0], m1[1], m2[0], m2[1], { color: P.ink, k, width: 5, o }) : '';
  add(up ? '' : arrow, plane, sweep, arrow3(P, o, cam, [0, 0, 0], a, { color: P.accent, k, label: 'a', off: [12, 34] }), arrow3(P, o, cam, [0, 0, 0], b, { color: P.main, k, label: 'b' }), up ? arrow : '');
  const X = 1200, v = p => '(' + p.map(q => fmt(q, 1).replace('-', '−').replace(/^−?0[.,]0$/, '0').replace(/[.,]0$/, '')).join('; ') + ')', m = [0, 0, n[2] * (flip > 0.5 ? -1 : 1)]; say(e, X, 360, 'a = ' + v(a), 40, P.accent, 'start'); say(e, X, 430, 'b = ' + v(b), 40, P.main, 'start');
  if (show > 0.9) say(e, X, 530, (flip > 0.5 ? 'b × a = ' : 'a × b = ') + v(m), 46, dark(P.extra), 'start'); if (s > 9) { say(e, X, 640, T.check, 32, P.ink, 'start'); say(e, X, 700, (flip > 0.5 ? '(b × a)' : '(a × b)') + ' ∙ a = 0', 40, P.ink, 'start'); say(e, X, 765, (flip > 0.5 ? '(b × a)' : '(a × b)') + ' ∙ b = 0', 40, P.ink, 'start'); }
  return { n: m[2], z, zero: [dot3(n, a), dot3(n, b)], show };
}
