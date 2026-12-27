// Fast at first, slow at the end: constant current up to 4.2 V, then constant voltage while the current fades.
import { can } from '../../../engine/cells.mjs';
import { pair, trace, say, broken, DASH } from '../../../engine/pair.mjs';
import { dotted } from '../../../engine/board.mjs';
import { NEW } from '../setup.mjs';

const MIN = 8.8; export const spec = { dur: 11.5, t0: 0.5, slow: 1 };   // minutes shown in one second
export const keys = [0, 24 / MIN, 48 / MIN, 60 / MIN, 84 / MIN];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, t = clamp(s * MIN, 0, NEW.tEnd / 60), f = m => NEW.at(m * 60), c = f(t), cv = NEW.tCV / 60;
  add(can(P, o, { x: 500 * k, y: 430 * k, k: 1.6 * k, length: 400, r: 78, level: c.s })); say(e, 500, 660, fmt(100 * c.s, 0) + ' %', 96, P.accent); say(e, 500, 740, fmt(t, 0) + ' min', 48, P.ink);
  if (s > 0) { say(e, 500, 850, t < cv - 0.01 ? T.cc : T.cv, 40, t < cv - 0.01 ? P.accent : P.main); say(e, 500, 905, t < cv - 0.01 ? T.ccNote : T.cvNote, 32, P.ink); }
  const g = pair(e, { end: 90, xticks: [0, 30, 60, 90], xlabel: T.minutes, top: { lim: [0, 6], ticks: [0, 2.5, 5], label: T.current }, low: { lim: [2.9, 4.4], ticks: [3, 3.6, 4.2], label: T.poleAx } });
  trace(e, g.v.tf, m => f(m).E, t, P.accent, { step: 0.5, extra: DASH(k), mark: '' }); broken(e, 1110, 850); say(e, 1440, 846, T.from3, 24, P.ink, 'end');
  if (t > 8) { const [ux, uy] = g.v.tf([t, c.U]), [, ey] = g.v.tf([t, c.E]); say(e, ux / k + 18, uy / k - 4, 'U', 32, P.main, 'start'); say(e, ux / k + 18, ey / k + 26, 'E', 32, P.accent, 'start'); }
  trace(e, g.f.tf, m => f(m).I, t, P.accent, { step: 0.5, mark: P.extra }); trace(e, g.v.tf, m => f(m).U, t, P.main, { step: 0.5, mark: P.extra }); if (t >= cv) add(dotted([g.f.tf([cv, 5.6]), g.v.tf([cv, 2.9])], P.ink, k));
  return { t, s: c.s, I: c.I, U: c.U, E: c.E };
}
