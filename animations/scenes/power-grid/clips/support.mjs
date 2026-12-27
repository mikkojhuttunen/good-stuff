// Wind power meets the grid through power electronics. It can only follow the grid, or it can be built to support it.
import { turbine, pylon, box } from '../../../engine/grid.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { seg } from '../../../engine/core.mjs';
import { FINLAND as F, run } from '../setup.mjs';
import { freq, trail } from './inertia.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
const RATE = 5; export const keys = [0, 1.9, 4.6, 7.4, 10];

export function draw(e) {
  const { P, k, T, s, add, dark } = e, a = run(F.energy[0]), b = run(F.energy[0], F.fast), t1 = Math.max(0, Math.min(24, (s - 1.2) * RATE)), t2 = Math.max(0, Math.min(24, (s - 5.4) * RATE)), bat = seg(s, 4.0, 4.5), Y = 610;
  add(path(P, [[270, Y], [860, Y]], { k, width: 7 }), path(P, [[120, 760], [320, 760]], { k, width: 4 }), turbine(P, { x: 220, y: 760, h: 330, k, angle: -Math.max(0, s) * 1.1 }), path(P, [[230, Y], [270, Y]], { k, width: 7 }), box(P, { x: 520, y: Y, w: 190, h: 110, k, color: P.lens || P.ground }), pylon(P, { x: 870, y: 760, h: 300, k })); say(e, 520, Y - 4, T.conv[0], 28, P.ink); say(e, 520, Y + 32, T.conv[1], 28, P.ink); say(e, 220, 810, e.fmt(5.6, 1) + ' MW', 32, P.accent); say(e, 870, 810, '50 Hz', 32, P.ink);
  faded(e, bat, () => { add(path(P, [[520, Y + 55], [520, 755]], { k, width: 7 }), box(P, { x: 520, y: 805, w: 230, h: 100, k, color: P.ground })); for (let i = 0; i < 4; i++) add('<rect x="' + (425 + 50 * i) * k + '" y="' + 772 * k + '" width="' + 38 * k + '" height="' + 66 * k + '" fill="' + dark(P.extra) + '"/>'); say(e, 520, 890, T.battery, 30, dark(P.extra)); }); say(e, 500, 330, s < 4.2 ? T.follows : T.supports, 34, s < 4.2 ? P.main : P.accent);
  if (t2 > 0 && t2 < 20) add(vector(520 * k, (Y - 95) * k, 800 * k, (Y - 95) * k, { color: P.accent, k, width: 10, o: e.o }));
  const g = freq(e); trail(e, g, a, t1, P.main); if (s > 5.4) trail(e, g, b, t2, P.accent, '14 9'); if (s > 3) say(e, 1180, 905, T.without, 28, P.main, 'start'); if (s > 6) say(e, 1180, 948, T.with, 28, P.accent, 'start'); say(e, 520, 950, T.model, 26, P.ink); return { low: a.low, better: b.low };
}
