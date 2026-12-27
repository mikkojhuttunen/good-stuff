// Positive, zero and negative work, and what the sum does.
import { say, faded } from '../../../engine/pair.mjs';
import { arrow, sled } from '../../../engine/plane.mjs';
import { seg } from '../../../engine/core.mjs';
import { F, DEG, FR, S, M, G, pull, rub, net, vEnd } from '../setup.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.6, 8.2, 11.6]; const RAD = Math.PI / 180, Y = 640;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, x = 480 + 14 * s, on = [1.4, 3.6, 5.8].map(t => seg(s, t, t + 0.4)), n = 0.3, up = M * G - F * Math.sin(DEG * RAD), minus = v => fmt(v, 0).replace('-', '−'); add('<path d="M' + 110 * k + ' ' + Y * k + 'H' + 1040 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>', sled(P, { x, y: Y, k }));
  const R = [x + 78, Y - 40]; arrow(e, R, [R[0] + 190, R[1] - 110], P.main, 10); say(e, R[0] + 206, R[1] - 122, T.rope, 32, P.main, 'start'); faded(e, 1, () => { arrow(e, [x - 8, Y - 104], [x - 8, Y - 104 - n * up], P.accent, 9); arrow(e, [x - 8, Y - 72], [x - 8, Y - 72 + n * M * G + 60], P.accent, 9); say(e, x - 30, Y - 180, T.snow, 32, P.accent, 'end'); say(e, x - 30, Y + 98, T.weight, 32, P.accent, 'end'); }); say(e, 1040, 785, T.scale, 28, P.ink, 'end'); faded(e, 1, () => { arrow(e, [x - 82, Y - 12], [x - 250, Y - 12], dark(P.extra), 10); say(e, x - 180, Y - 36, T.friction, 32, dark(P.extra)); }); arrow(e, [300, 900], [760, 900], P.ink, 6); say(e, 530, 880, T.motion, 30, P.ink);
  const row = (y, a, b, w, c, share) => faded(e, share, () => { say(e, 1150, y, a, 36, c, 'start'); say(e, 1540, y, b, 34, P.ink, 'end'); say(e, 1780, y, w, 42, c, 'end'); }); say(e, 1540, 350, T.angle, 30, P.ink, 'end'); say(e, 1780, 350, T.work10, 30, P.ink, 'end'); row(420, T.rope, '30°', '+' + fmt(pull(S), 0) + ' J', P.main, on[0]); row(500, T.weight, '90°', '0 J', P.accent, on[1]); row(570, T.snow, '90°', '0 J', P.accent, on[1]); row(650, T.friction, '180°', minus(rub(S)) + ' J', dark(P.extra), on[2]);
  faded(e, seg(s, 7, 7.4), () => { add('<path d="M' + 1150 * k + ' ' + 690 * k + 'H' + 1780 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, 1150, 750, T.sum, 38, P.ink, 'start'); say(e, 1780, 750, '+' + fmt(net(S), 0) + ' J', 46, P.ink, 'end'); }); faded(e, seg(s, 9.4, 9.8), () => { say(e, 1465, 850, '½ m v² = ' + fmt(net(S), 0) + ' J', 44, P.main); say(e, 1465, 915, T.speed + ' ' + fmt(vEnd, 1) + ' m/s', 36, P.main); }); return { pull: pull(S), rub: rub(S), net: net(S), v: vEnd };
}
