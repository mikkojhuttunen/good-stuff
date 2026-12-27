// Where the simple rule ends: in very strong laser light an electron can take two photons at once.
import { step } from '../../../engine/photocell.mjs';
import { electron, photon, colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eo, eio } from '../../../engine/core.mjs';
import { kinetic } from '../../../engine/physics/photoelectric.mjs';
import { W, RED, left, dash } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [1.7, 4.3, 7, 9.4, 11.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, q = step(P, { x: 150, y0: 610, k, unit: 95, W, w: 320, out: 520 }), c = dark(colourOf(P, RED)), E1 = left(RED) + W, E2 = kinetic(RED, W, 2), Y = q.at(-W) - 18; add(q.svg); say(e, 740, 656, T.free, 30, P.ink); say(e, 310, 912, T.inside, 27, P.accent);
  const one = eo(seg(s, 0.9, 1.3)), back = eo(seg(s, 1.9, 2.4)), two = eo(seg(s, 3.5, 4)); if (s < 0.9) add(photon(P, { x: 200 - 300 * (0.9 - Math.max(0, s)) + 30, y: Y - 90, k, nm: RED, length: 110, amp: 18 })); if (s >= 2.7 && s < 3.5) for (const d of [70, 150]) add(photon(P, { x: 340 - 300 * (3.5 - s), y: Y - d, k, nm: RED, length: 110, amp: 18 }));
  if (one > 0.03) add(path(P, [[230, Y], [230, Y - 95 * E1 * one]], { k, width: 9, color: c })); add(electron(P, { x: 230, y: Y - 95 * E1 * (one - back), k })); const xe = 370 + Math.max(0, s - 4) * 300; if (two > 0.03) { add(path(P, [[370, Y], [370, Y - 95 * E1 * 2 * two]], { k, width: 9, color: c })); if (two > 0.9) add(path(P, [[348, Y - 95 * E1], [392, Y - 95 * E1]], { k, width: 4, dash: '7 6' })); } if (xe < 980) add(electron(P, { x: xe, y: Y - 95 * 2 * E1 * two, k, op: Math.round(10 * Math.min(1, (980 - xe) / 80)) / 10 }));
  faded(e, seg(s, 4, 4.5), () => say(e, 560, 405, '2 × ' + fmt(E1, 2) + ' − ' + fmt(W, 2) + ' = ' + fmt(E2, 2) + ' eV', 38, c, 'start')); faded(e, seg(s, 4, 4.5), () => say(e, 560, 455, T.noStop, 29, P.ink, 'start'));
  const on = seg(s, 5.2, 5.8), g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 420 * k, xlim: [0, 3.2], ylim: [0, 9.6], xlabel: T.bright, ylabel: T.count, k, ticks: { x: [0, 1, 2, 3].map(v => [v, String(v)]), y: [0, 1, 2, 4, 9].map(v => [v, String(v)]) } }); faded(e, on, () => { add(g.axes); const a = 3 * eio(seg(s, 5.6, 6.6)), b = 3 * eio(seg(s, 7.8, 8.9)); if (a > 0.02) add(curve([[0, 0], [a, a]], g.tf, P.accent, 6, k)); if (a > 2) { add(dot(g.tf([2, 2]), P.accent, k, 12)); say(e, 1740, 735, T.ones, 30, P.accent, 'end'); } if (b > 0.02) add(curve(Array.from({ length: 41 }, (_, i) => (b * i) / 40).map(u => [u, u * u]), g.tf, P.main, 6, k, dash(k, 16, 9))); if (b > 2) { add(dot(g.tf([2, 4]), P.main, k, 12), dotted([g.tf([2, 0]), g.tf([2, 4])], P.ink, k, 3)); say(e, 1560, 400, T.twos, 30, P.main, 'end'); } });
  faded(e, seg(s, 10.2, 10.8), () => { say(e, 1460, 905, 'Eₖ = n h f − W', 50, P.ink); say(e, 1460, 950, T.rule, 28, P.ink); }); return { E2, one: left(RED) };
}
