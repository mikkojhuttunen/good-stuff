// The model assumed a constant inner resistance. In an old or cold cell it is larger: the limit is met earlier and charging takes longer.
import { pair, trace, say, DASH } from '../../../engine/pair.mjs';
import { can } from '../../../engine/cells.mjs';
import { NEW, OLD, r } from '../setup.mjs';

const MIN = 13; export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, OLD.tCV / 60 / MIN, 48 / MIN, OLD.timeTo(0.8) / 60 / MIN, 120 / MIN];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, t = clamp(s * MIN, 0, 120), f = c => m => { const q = c.at(m * 60); return m * 60 > c.tEnd ? { ...q, I: 0 } : q; }, a = f(NEW)(t), b = f(OLD)(t), row = (y, name, c, col) => { say(e, 170, y - 95, name, 34, col, 'start'); add(can(P, o, { x: 380 * k, y: y * k, k: 1.1 * k, length: 380, r: 58, level: c.s })); say(e, 640, y + 20, fmt(100 * c.s, 0) + ' %', 64, col, 'start'); };
  row(420, T.fresh + ', r = ' + fmt(r, 2) + ' Ω', a, P.accent); row(690, T.aged + ', r = ' + fmt(3 * r, 2) + ' Ω', b, P.main); say(e, 500, 890, fmt(t, 0) + ' min', 48, P.ink);
  const g = pair(e, { end: 120, xticks: [0, 30, 60, 90, 120], xlabel: T.minutes, top: { lim: [0, 6], ticks: [0, 2.5, 5], label: T.current }, low: { lim: [0, 110], ticks: [0, 50, 80, 100], label: T.levelAx } });
  for (const [G, key, m] of [[g.f, 'I', 1], [g.v, 's', 100]]) { trace(e, G.tf, x => f(NEW)(x)[key] * m, t, P.accent, { step: 0.5 }); trace(e, G.tf, x => f(OLD)(x)[key] * m, t, P.main, { step: 0.5, extra: DASH(k), width: 6 }); }
  if (t * 60 > NEW.tEnd) say(e, 1566, 420, T.off, 28, P.accent, 'start');
  return { t, fresh: a.s, aged: b.s, Ia: a.I, Ib: b.I };
}
