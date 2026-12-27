// One jump, one photon: the energy the electron loses is the energy of the photon, and the energy sets the colour.
import { photon, nmX, colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { upper, scale, band, hop, eV, BOX } from '../draw.mjs';
import { level, BALMER } from '../setup.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 1.6, 3, 5, 7.5]; const J = BALMER[0];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, L = upper(e, [2, 3]); hop(e, { x: 500, from: L.at(level(3)), to: L.at(level(2)), t: s - 1, color: colourOf(P, J.nm) }); const mid = (L.at(level(3)) + L.at(level(2))) / 2;
  if (s > 1.1 && s < 2.2) add(photon(P, { x: 620 + 400 * (s - 1.1), y: mid, k, nm: J.nm, op: Math.min(1, (2.2 - s) * 4) }));
  faded(e, seg(s, 2.2, 2.7), () => { say(e, 1090, 320, T.lost, 34, P.ink, 'start'); say(e, 1090, 378, eV(e, level(3)) + ' − (' + eV(e, level(2)) + ') = ' + fmt(J.E, 2) + ' eV', 38, P.accent, 'start'); });
  faded(e, seg(s, 3.6, 4.2), () => { say(e, 1090, 470, T.colour, 34, P.ink, 'start'); say(e, 1090, 528, 'λ = hc / E = ' + fmt(J.nm, 0) + ' nm', 44, P.main, 'start'); });
  faded(e, seg(s, 5.4, 6.2), () => { band(e, 640, 120, { lines: [J.nm] }); scale(e, 760); say(e, nmX(BOX, J.nm), 622, fmt(J.nm, 0) + ' nm', 34, dark(P.main)); }); return { E: J.E, nm: J.nm };
}
