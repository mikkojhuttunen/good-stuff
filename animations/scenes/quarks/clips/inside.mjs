// From the atom to the quark: every picture magnifies a part of the one before.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { rich } from '../../../engine/pair.mjs';
import { hadron, quark } from '../../../engine/quarks.mjs';
import { nucleus } from '../../../engine/nuclei.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { electron } from '../../../engine/levels.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const X = [240, 570, 900, 1230], Y = 470, R = 118;
export function draw(e) {
  const { P, k, T, s, add } = e, ring = x => add('<circle cx="' + x * k + '" cy="' + Y * k + '" r="' + R * k + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'), last = seg(s, 13.2, 13.8);
  X.slice(0, 3).forEach((x, i) => { const u = i < 2 ? seg(s, 4.4 + 4.2 * i, 5 + 4.2 * i) : last, w = [13, 24, 36][i]; faded(e, u, () => add('<path d="M' + x * k + ' ' + (Y - w) * k + 'L' + (X[i + 1] - 40) * k + ' ' + (Y - R + 7) * k + 'M' + x * k + ' ' + (Y + w) * k + 'L' + (X[i + 1] - 40) * k + ' ' + (Y + R - 7) * k + '" stroke="' + P.ink + '" stroke-opacity=".45" stroke-width="' + 3 * k + '"/>')); });
  ring(X[0]); add('<circle cx="' + X[0] * k + '" cy="' + Y * k + '" r="' + 100 * k + '" fill="' + mix(P.accent, P.ground, 0.18) + '"/><circle cx="' + X[0] * k + '" cy="' + Y * k + '" r="' + 60 * k + '" fill="' + mix(P.accent, P.ground, 0.32) + '"/><circle cx="' + X[0] * k + '" cy="' + Y * k + '" r="' + 7 * k + '" fill="' + P.main + '"/>', electron(P, { x: X[0] + 52, y: Y - 48, k, r: 13 }));
  ring(X[1]); add(nucleus(P, { x: X[1], y: Y, Z: 6, A: 12, k, r0: 40, seed: 'c' }).svg); if (s < 13.2) { ring(X[2]); say(e, X[2], Y + 24, 'p', 70, P.main); } else hadron(e, { x: X[2], y: Y, R, r: 30, turn: 0 }); faded(e, last, () => { ring(X[3]); quark(e, { x: X[3], y: Y, r: 46, kind: 'd' }); });
  T.names.forEach((n, i) => faded(e, i < 3 ? 1 : last, () => say(e, X[i], Y + 180, n, 36, P.ink))); [['10', ['−10'], ' m'], ['5 × 10', ['−15'], ' m'], ['2 × 10', ['−15'], ' m'], ['< 10', ['−18'], ' m']].forEach((q, i) => faded(e, i < 3 ? seg(s, [4.6, 5.2, 9.4][i], [5.2, 5.8, 10][i]) : last, () => rich(e, X[i], Y + 236, q, 34, P.accent)));
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.inside, 560, 780); faded(e, seg(s, 17, 17.6), () => say(e, 120, 880, T.point, 38, P.main, 'start')); return { shown: last ? 4 : 3 };
}
