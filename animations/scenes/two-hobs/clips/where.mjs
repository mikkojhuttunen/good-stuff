// Where did the energy go? Stacked bars of the same race, up to boiling.
import { stack, baseline } from '../../../engine/bars.mjs';
import { say } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { SAME } from '../setup.mjs';

const SPEED = 60; export const spec = { dur: 9, t0: 0.5, slow: 1 };
export const keys = [0, 1.5, SAME.induction.tEnd / SPEED, SAME.plate.tEnd / SPEED, 7.6]; const U = 0.82, BASE = 880, X = [200, 560], W = 200;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, t = Math.max(0, s * SPEED), res = ['plate', 'induction'].map(kind => { const r = SAME[kind], q = r.at(Math.min(t, r.tEnd)); return [q.stored[2], q.stored[1], q.stored[0], q.lost, q.given].map(v => v / 1000); }), fills = [P.lens || P.accent, mix(P.ink, P.ground, 0.32), P.main, P.extra];
  add(baseline(P, 150 * k, 820 * k, BASE * k, k)); res.forEach((q, i) => { add(stack(X[i] * k, BASE * k, W * k, q.slice(0, 4).map((v, j) => ({ v, fill: fills[j], edge: P.ink, op: j > 1 ? 0.6 : 0.9 })), U, k)); say(e, X[i] + W / 2, 930, T[['plate', 'induction'][i]], 34, [P.main, P.accent][i]); if (q[4] > 1) say(e, X[i] + W / 2, BASE - q[4] * U - 18, fmt(q[4], 0) + ' kJ', 38, P.ink); });
  const RX = 930; say(e, 1470, 330, T.plateShort, 34, P.main, 'end'); say(e, 1740, 330, T.indShort, 34, P.accent, 'end'); T.parts.forEach((name, j) => { const y = 420 + 82 * j; add('<rect x="' + RX * k + '" y="' + (y - 28) * k + '" width="' + 34 * k + '" height="' + 34 * k + '" fill="' + fills[j] + '" fill-opacity="' + (j > 1 ? 0.6 : 0.9) + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, RX + 54, y, name, 34, P.ink, 'start'); if (s > 0.2) res.forEach((q, i) => say(e, i ? 1740 : 1470, y, fmt(q[j], 0) + ' kJ', 38, P.ink, 'end')); });
  if (s > 6.4) { say(e, RX, 800, T.intoWater, 36, dark(P.extra), 'start'); res.forEach((q, i) => say(e, i ? 1740 : 1470, 800, fmt((100 * q[0]) / q[4], 0) + ' %', 52, [P.main, P.accent][i], 'end')); }
  return { plate: res[0], induction: res[1], share: res.map(q => (q[4] ? q[0] / q[4] : 0)) };
}
