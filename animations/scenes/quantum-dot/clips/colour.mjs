// A large and a small dot: the narrower the box, the longer the drop and the bluer the photon.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { photon, electron, colourOf } from '../../../engine/levels.mjs';
import { glow, dotEnergy, BULK } from '../../../engine/physics/quantum.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const DOTS = [[6, 330, 260, 4.4], [2, 1010, 120, 8.6]], Y0 = 740, H = 130;   // size (nm), x, half width, start; H: page units for one eV
export function draw(e) {
  const { P, k, T, s, add, fmt } = e; DOTS.forEach(([d, x, w, t], i) => { const E = dotEnergy(d), nm = glow(d), top = Y0 - H * E, seen = i ? seg(s, 7.4, 8) : seg(s, 3.9, 4.3), u = eio(seg(s, t + 0.8, t + 1.6)), c = colourOf(P, nm); { faded(e, seen, () => { for (const y of [top, Y0]) add('<path d="M' + (x - w / 2) * k + ' ' + y * k + 'H' + (x + w / 2) * k + '" stroke="' + P.ink + '" stroke-width="' + 7 * k + '" stroke-linecap="round"/>'); add(electron(P, { x: x - w / 5, y: top - 20 + (Y0 - top) * u, k, r: 19 })); }); for (const q of [-1, 1]) add('<path d="M' + (x + q * (w / 2 + 14)) * k + ' ' + 350 * k + 'V' + 780 * k + '" stroke="' + P.ink + '" stroke-opacity=".45" stroke-width="' + 5 * k + '"/>'); say(e, x, 840, T.sizes[i], 36, P.ink); say(e, x, 884, fmt(d, 0) + ' nm', 34, P.ink); }
    const X = x + w / 2 + 45; if (s > t + 1.1) { const m = seg(s, t + 1.1, t + 2.2); faded(e, m, () => { add(photon(P, { x: X + 60 + 120 * m, y: 480, k, nm, color: c, length: 150 })); say(e, X + 100, 570, fmt(E, 1) + ' eV', 40, P.main); }); } faded(e, seg(s, 13 + 0.3 * i, 13.5 + 0.3 * i), () => say(e, X + 100, 630, fmt(nm, 0) + ' nm', 36, P.ink)); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.colour, 560, 370); faded(e, seg(s, 13, 13.5), () => say(e, 120, 330, 'λ = hc / E', 42, P.ink, 'start')); faded(e, seg(s, 17, 17.5), () => say(e, 120, 942, T.bulk, 32, P.accent, 'start')); return { big: dotEnergy(6), small: dotEnergy(2), nm: [glow(6), glow(2)], bulk: BULK };
}
