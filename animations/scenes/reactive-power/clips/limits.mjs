// What happens at which frequency: a ladder from 50.1 down to 48.8 Hz.
import { say, faded } from '../../../engine/pair.mjs';
import { path, body } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { LIMITS } from '../../../engine/physics/acpower.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.6, 10.4]; const y = f => 330 + (50.2 - f) * 350;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, f = 50 - 0.3 * eio(seg(s, 1, 2.2)) - 0.45 * eio(seg(s, 3.4, 4.6)) - 0.5 * eio(seg(s, 6, 7.2)) + 1.2 * eio(seg(s, 8.4, 9.8)), X = 330, W = 130, zone = (a, b, c, op) => add('<rect x="' + X * k + '" y="' + (y(b) * k).toFixed(1) + '" width="' + W * k + '" height="' + ((y(a) - y(b)) * k).toFixed(1) + '" fill="' + c + '" fill-opacity="' + op + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); zone(49.9, 50.1, P.accent, 0.45); zone(49.5, 49.9, P.extra, 0.25); zone(49.0, 49.5, P.extra, 0.6); zone(48.7, 49.0, P.main, 0.6);
  for (const v of [50.1, 49.9, 49.5, 49.0, 48.8]) { add(path(P, [[X - 14, y(v)], [X, y(v)]], { k, width: 4 })); say(e, X - 26, y(v) + 11, fmt(v, 1), 34, P.ink, 'end'); } say(e, X + W / 2, 300, 'Hz', 32, P.ink); add(path(P, [[X, y(f)], [X + W + 60, y(f)]], { k, color: P.ink, width: 6 }), body(P, { x: X + W + 78, y: y(f), r: 18, k, color: P.main })); say(e, X + W + 112, y(f) + 16, fmt(f, 2) + ' Hz', 46, P.main, 'start');
  T.steps.forEach((q, i) => faded(e, i ? seg(s, [0, 1.6, 4, 6.6][i], [0, 1.6, 4, 6.6][i] + 0.5) : 1, () => { const Y = 360 + 140 * i; say(e, 1010, Y, q[0], 38, [P.accent, dark(P.extra), dark(P.extra), P.main][i], 'start'); say(e, 1010, Y + 46, q[1], 30, P.ink, 'start'); })); return { f, limits: LIMITS };
}
