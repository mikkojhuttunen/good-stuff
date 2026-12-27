// Five bottles of the same substance glow in five colours: only the size of the dots differs.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { bottle } from '../../../engine/clouds.mjs';
import { colourOf } from '../../../engine/levels.mjs';
import { glow } from '../../../engine/physics/quantum.mjs';
import { SIZES } from '../setup.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
export function draw(e) {
  const { P, k, T, s, add, fmt } = e; SIZES.forEach((d, i) => { const x = 210 + 270 * i, nm = glow(d); add(bottle(P, { x, y: 560, k, z: 1.05, color: colourOf(P, nm) })); faded(e, seg(s, 4.6 + 0.25 * i, 5 + 0.25 * i), () => { add('<circle cx="' + x * k + '" cy="' + 680 * k + '" r="' + 11 * d * k + '" fill="' + colourOf(P, nm) + '" fill-opacity=".85" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); }); faded(e, seg(s, 8.8 + 0.25 * i, 9.2 + 0.25 * i), () => say(e, x, 806, fmt(d, d % 1 ? 1 : 0) + ' nm', 38, P.ink)); faded(e, seg(s, 13 + 0.25 * i, 13.4 + 0.25 * i), () => say(e, x, 310, 'λ = ' + fmt(nm, 0) + ' nm', 32, P.ink)); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.dots, 560, 700); faded(e, seg(s, 17, 17.5), () => say(e, 120, 900, T.hair, 38, P.main, 'start')); return { nm: SIZES.map(glow), hair: 70000 / SIZES[2] };
}
