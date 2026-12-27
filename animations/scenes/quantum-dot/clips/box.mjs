// Only whole half waves fit in a box, so only certain energies are possible.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { curve } from '../../../engine/plot.mjs';
import { boxLevel, boxWave } from '../../../engine/physics/quantum.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const X = 170, W = 520, Y = [780, 610, 440], at = [4.4, 5, 5.6];
export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, wall = x => add('<path d="M' + x * k + ' ' + 340 * k + 'V' + 850 * k + '" stroke="' + P.ink + '" stroke-width="' + 12 * k + '" stroke-linecap="round"/>'), C = [P.accent, dark(P.extra), P.main], wave = (y, f, c, w = 7) => add(curve(Array.from({ length: 81 }, (_, i) => [i / 80, f(i / 80)]), ([u, v]) => [(X + W * u) * k, (y - v) * k], c, w, k)); wall(X); wall(X + W); say(e, X + W / 2, 905, T.box, 32, P.ink);
  const ask = seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)); faded(e, seg(s, 0.4, 0.8) * (1 - seg(s, 3.6, 4)), () => wave(600, u => 60 * Math.sin(2.6 * Math.PI * u) * Math.cos(5 * s), P.ink)); choices(e, ask, T.answers.box, 800, 480);
  Y.forEach((y, i) => faded(e, seg(s, at[i], at[i] + 0.5), () => { add('<path d="M' + X * k + ' ' + y * k + 'H' + (X + W) * k + '" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '" stroke-dasharray="' + 3 * k + ' ' + 10 * k + '"/>'); wave(y, u => 58 * boxWave(i + 1, u) * (Number.isInteger(e.o.key) ? 1 : Math.cos((2.2 + i) * (s - 6.8))), C[i]); say(e, 740, y + 12, T.halves[i], 34, C[i], 'start'); }));
  Y.forEach((y, i) => faded(e, seg(s, 9 + 0.3 * i, 9.5 + 0.3 * i), () => say(e, 1040, y + 12, 'λ = ' + ['2 L', 'L', '2 L / 3'][i], 34, C[i], 'start'))); faded(e, seg(s, 13, 13.5), () => say(e, 740, 350, T.fast, 34, P.ink, 'start')); Y.forEach((y, i) => faded(e, seg(s, 17 + 0.3 * i, 17.4 + 0.3 * i), () => say(e, 1430, y + 12, fmt(boxLevel(i + 1), 1) + ' eV', 38, C[i], 'end'))); return { E: [1, 2, 3].map(n => boxLevel(n)) };
}
