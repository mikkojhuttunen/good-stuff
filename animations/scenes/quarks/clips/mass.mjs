// The three quarks weigh one percent of the proton. The rest is energy.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { hadron, quark } from '../../../engine/quarks.mjs';
import { MASS, PROTON, NEUTRON, share } from '../../../engine/physics/particles.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const X = 560, W = 780, sum = PROTON.reduce((a, q) => a + MASS[q], 0);
export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, w = (W * sum) / MASS.p, u = eio(seg(s, 4.6, 6.2)); hadron(e, { x: 290, y: 510, R: 150, r: 42 }); say(e, 290, 720, T.proton, 38, P.ink); ['u', 'u', 'd'].forEach((q, i) => { quark(e, { x: X + 34 + 170 * i, y: 380, r: 32, kind: q }); say(e, X + 78 + 170 * i, 392, fmt(MASS[q], 1), 34, P.ink, 'start'); }); say(e, X + 520, 392, '= ' + fmt(sum, 0) + ' MeV', 38, P.ink, 'start'); say(e, 120, 830, 'E = m c²: ' + T.asEnergy, 36, P.main, 'start'); choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.mass, X + 10, 500);
  faded(e, seg(s, 4, 4.4), () => { add('<rect x="' + X * k + '" y="' + 470 * k + '" width="' + w * k + '" height="' + 60 * k + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + 2 * k + '"/>'); say(e, X + 24, 512, T.quarks, 32, P.main, 'start'); add('<rect x="' + X * k + '" y="' + 580 * k + '" width="' + W * u * k + '" height="' + 60 * k + '" fill="' + P.extra + '" fill-opacity=".45" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/><rect x="' + X * k + '" y="' + 580 * k + '" width="' + w * k + '" height="' + 60 * k + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + 2 * k + '"/>'); }); faded(e, seg(s, 5.9, 6.5), () => say(e, X + W, 690, T.proton + ' ' + fmt(MASS.p, 0) + ' MeV', 38, P.ink, 'end'));
  faded(e, seg(s, 8.8, 9.4), () => say(e, X + W / 2, 622, T.rest, 34, dark(P.extra)));  const you = 70 * (0.55 * share(PROTON, MASS.p) + 0.45 * share(NEUTRON, MASS.n)); faded(e, seg(s, 17, 17.6), () => say(e, 120, 900, T.you, 38, P.accent, 'start')); return { sum, share: sum / MASS.p, you };
}
