// The question: is some of the current used up in the lamp? Two ammeters answer.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { one } from '../setup.mjs';
import { show, meter } from '../draw.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0.4, 2.6, 5, 7.6, 10.6];

export function draw(e) {
  const { P, k, T, s, fmt, dark } = e, on = s > 1.2, m = show(e, one(on), { x: 190, y: 430, unit: 125, t: s - 1.2 }), I = m.sol.I.A1, J = Math.max(0, s - 1.2) * m.sol.P.L; say(e, 315, 340, T.before, 32, P.accent); say(e, 815, 340, T.after, 32, P.accent); say(e, 315, 545, fmt(I, 2) + ' A', 46, P.accent); say(e, 815, 545, fmt(m.sol.I.A2, 2) + ' A', 46, P.accent);
  const X = 1130; say(e, X, 380, T.guess, 34, P.ink, 'start'); T.options.forEach((q, i) => { const ok = i === 1, off = seg(s, 3.6, 4.2); say(e, X + 20, 440 + 52 * i, (i + 1) + '. ' + q, 32, off > 0.5 ? (ok ? P.accent : P.ink) : P.ink, 'start'); if (ok) faded(e, off, () => e.add('<rect x="' + (X + 2) * k + '" y="' + 458 * k + '" width="' + 600 * k + '" height="' + 48 * k + '" rx="' + 12 * k + '" fill="none" stroke="' + P.accent + '" stroke-width="' + 5 * k + '"/>')); });
  faded(e, seg(s, 6, 6.6), () => { say(e, X, 660, T.charge, 32, P.ink, 'start'); say(e, 1800, 660, T.same, 38, P.accent, 'end'); say(e, X, 730, T.energy, 32, P.ink, 'start'); say(e, 1800, 730, fmt(J, 0) + ' J', 42, P.main, 'end'); meter(e, X, 755, 670, J / 30, P.main); }); faded(e, seg(s, 8.8, 9.4), () => say(e, 1465, 880, T.sum, 29, dark(P.main))); return { before: I, after: m.sol.I.A2, P: m.sol.P.L };
}
