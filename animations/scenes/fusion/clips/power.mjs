// A cubic metre of the Sun's core gives surprisingly little power.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { choices } from '../../../engine/story.mjs';
import { POWER } from '../../../engine/physics/fusion.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const X0 = 470, D = 135, Y = [400, 530, 660], at = v => X0 + D * Math.log10(v);
const cube = ({ P, k, add }, x, y, a, c) => { const d = a * 0.32, q = pts => pts.map(p => (p[0] * k).toFixed(1) + ' ' + (p[1] * k).toFixed(1)).join('L'), f = (pts, t) => add('<path d="M' + q(pts) + 'Z" fill="' + mix(c, P.ground, t) + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-linejoin="round"/>'); f([[x, y], [x + a, y], [x + a, y - a], [x, y - a]], 0.55); f([[x, y - a], [x + a, y - a], [x + a + d, y - a - d], [x + d, y - a - d]], 0.3); f([[x + a, y], [x + a + d, y - d], [x + a + d, y - a - d], [x + a, y - a]], 0.75); };
export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, c = [P.extra, P.accent, P.main], from = [4.6, 8.8, 13]; cube(e, 150, 560, 170, P.extra); say(e, 262, 620, T.cube[0], 32, P.ink); say(e, 262, 660, T.cube[1], 32, P.ink); choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.power, 520, 440);
  faded(e, seg(s, 3.9, 4.4), () => { add('<path d="M' + X0 * k + ' ' + 730 * k + 'H' + 1400 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); [[0, '1 W'], [3, '1 kW'], [6, '1 MW']].forEach(([n, w]) => { const x = X0 + D * n; add('<path d="M' + x * k + ' ' + 730 * k + 'v' + 16 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, x, 782, w, 30, P.ink); }); say(e, 940, 832, T.perCube, 32, P.ink); });
  POWER.forEach(([n, v], i) => faded(e, seg(s, from[i], from[i] + 0.4), () => { const w = (at(v) - X0) * eio(seg(s, from[i] + 0.2, from[i] + 1.6)); add('<rect x="' + X0 * k + '" y="' + (Y[i] - 24) * k + '" width="' + w * k + '" height="' + 48 * k + '" fill="' + c[i] + '" fill-opacity=".7" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, X0, Y[i] - 38, T.things[i], 32, i ? c[i] : dark(c[i]), 'start'); faded(e, seg(s, from[i] + 1.4, from[i] + 1.8), () => say(e, X0 + w + 18, Y[i] + 12, [fmt(276, 0) + ' W', fmt(1.4, 1) + ' kW', fmt(0.6, 1) + ' MW'][i], 36, i ? c[i] : dark(c[i]), 'start')); })); faded(e, seg(s, 17, 17.5), () => say(e, 120, 910, T.slow_, 38, dark(P.extra), 'start')); return { people: 1 / 0.07, sun: POWER[0][1], person: POWER[1][1], iter: POWER[2][1] };
}
