// Why carbon dioxide and not nitrogen: a bending molecule has its charges out of line, a stretching pair has not.
import { molecule } from '../../../engine/atmosphere.mjs';
import { photon } from '../../../engine/levels.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { pair, trace, say } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };   // one second shows 50 femtoseconds: one period of the bending
export const keys = [0, 1.75, 3.25, 5.25, 7.75]; const HIT = 1;

export function draw(e) {
  const { o, P, k, T, s, add } = e, b = u => (u < HIT ? 0 : Math.sin(2 * Math.PI * (u - HIT)) * Math.min(1, (u - HIT) * 1.4)), t = Math.max(0, Math.min(8, s)), bend = 62 * b(t), Y = 440, y2 = 770, st = 13 * Math.sin(2 * Math.PI * 3.5 * t);
  add(molecule(P, { kind: 'CO2', x: 470, y: Y, k, bend })); const c = Y - (bend * 32) / 44, ox = Y + (bend * 6) / 22; say(e, 470, c + 14, '+', 44, P.ink); for (const x of [300, 640]) say(e, x, ox + 13, '−', 44, P.ink); if (Math.abs(bend) > 9) add(vector(800 * k, (Y + bend * 1.3) * k, 800 * k, (Y - bend * 1.3) * k, { color: P.main, k, width: 9, o }));
  if (s < HIT + 0.05) add(photon(P, { x: 330 + 130 * (Math.max(0, s) / HIT), y: Y + 110, k, nm: 900, color: P.main, length: 200 })); say(e, 130, 330, T.co2, 36, P.ink, 'start');
  add(molecule(P, { kind: 'N2', x: 470, y: y2, k, stretch: st })); const u = (t - 4.6) * 420; if (t > 4.6 && u < 800) add(photon(P, { x: 330 + u, y: y2 + 105, k, nm: 900, color: P.main, length: 200, op: Math.min(1, (800 - u) / 80) })); say(e, 130, 660, T.n2, 36, P.ink, 'start');
  const g = pair(e, { end: 400, xticks: [0, 100, 200, 300, 400], xlabel: T.femto, top: { lim: [-1.2, 1.2], ticks: [[0, '0']], label: T.dipole + ' CO₂' }, low: { lim: [-1.2, 1.2], ticks: [[0, '0']], label: T.dipole + ' N₂' } }); trace(e, g.f.tf, x => b(x / 50), 50 * t, P.main, { step: 1.5 }); trace(e, g.v.tf, () => 0, 50 * t, P.accent, { step: 20 }); return { bend: b(t), n2: 0 };
}
