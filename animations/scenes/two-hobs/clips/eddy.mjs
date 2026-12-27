// Close to the bottom of the pot: a changing current makes a changing field, and that drives currents in the steel.
import { flatCoil } from '../../../engine/kitchen.mjs';
import { eddyPlate } from '../../../engine/magnets.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { pair, trace, say } from '../../../engine/pair.mjs';

const TT = 4; export const spec = { dur: 10.5, t0: 0.5, slow: 1 };   // seconds shown for one period of 40 microseconds
export const keys = [0, 1, 2, 3, 8.5];

export function draw(e) {
  const { o, P, k, T, s, add, clamp } = e, t = clamp(s, 0, 8), ph = (2 * Math.PI * t) / TT, I = Math.cos(ph), J = Math.sin(ph);   // eddy current follows the change of the field, against it
  add(flatCoil(P, o, { x: 510 * k, y: 780 * k, k, r: 290, flow: I })); if (Math.abs(I) > 0.12) for (const x of [-150, 0, 150]) add(vector((510 + x) * k, (590 + 62 * I) * k, (510 + x) * k, (590 - 62 * I) * k, { color: P.accent, k, width: 8, o }));
  add(eddyPlate(P, { ...o, materials: { ...o.materials, mark: P.main } }, { x: 510 * k, y: 420 * k, k, r: 320, thick: 26, strength: Math.abs(J), sense: J > 0 ? 1 : -1 })); say(e, 510, 292, T.bottom, 32, P.ink); if (Math.abs(I) > 0.12) say(e, 700, 600, T.field, 32, P.accent, 'start'); say(e, 830, 850, T.coil, 32, P.ink, 'start');
  const g = pair(e, { end: 80, xticks: [0, 20, 40, 60, 80], xlabel: T.micro, top: { lim: [-1.2, 1.2], ticks: [[0, '0']], label: T.coilI }, low: { lim: [-1.2, 1.2], ticks: [[0, '0']], label: T.eddyI } }), w = Math.PI / 20;
  trace(e, g.f.tf, u => Math.cos(w * u), t * 10, P.accent, { step: 0.5 }); trace(e, g.v.tf, u => Math.sin(w * u), t * 10, P.main, { step: 0.5 }); trace(e, g.v.tf, u => Math.sin(w * u) ** 2, t * 10, P.extra, { step: 0.5, mark: '' }); say(e, 1735, 622, T.heat, 28, e.dark(P.extra), 'end'); return { I, J };
}
