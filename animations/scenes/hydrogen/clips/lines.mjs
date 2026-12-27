// Four jumps to the second level: four colours, and nothing in between.
import { photon, nmX, colourOf } from '../../../engine/levels.mjs';
import { say } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { upper, scale, band, hop, BOX } from '../draw.mjs';
import { level, BALMER } from '../setup.mjs';

const GAP = 1.6; export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.55, 3.15, 6.35, 8.4]; const X = [370, 480, 590, 700];

export function draw(e) {
  const { P, k, T, s, add, fmt } = e, L = upper(e, [2]), done = BALMER.map((q, i) => seg(s, i * GAP + 1.2, i * GAP + 1.4)), low = L.at(level(2));
  BALMER.forEach((q, i) => { const t = s - i * GAP, y0 = L.at(level(q.n)); if (t < 0 && !(i === 0 && t > -1)) return; hop(e, { x: X[i], from: y0, to: low, t: t - 0.4, color: colourOf(P, q.nm) }); if (t > 0.6 && t < 1.4) add(photon(P, { x: 780 + 420 * (t - 0.6), y: (y0 + low) / 2, k, nm: q.nm, op: Math.min(1, (1.4 - t) * 5) })); });
  band(e, 420, 170, { lines: BALMER.map((q, i) => ({ nm: q.nm, op: done[i] })) }); scale(e, 590); BALMER.forEach((q, i) => { if (done[i] > 0.5) say(e, nmX(BOX, q.nm) + [0, 0, 16, -16][i], i === 3 ? 400 : i === 2 ? 362 : 400, fmt(q.nm, 0), 32, P.ink); });
  say(e, BOX.x, 310, T.spectrum, 36, P.ink, 'start'); if (s > 7) { say(e, BOX.x, 780, T.gaps, 34, P.ink, 'start'); BALMER.forEach((q, i) => say(e, BOX.x + 170 * i, 838, fmt(q.E, 2) + ' eV', 36, P.accent, 'start')); } return { shown: done.filter(v => v > 0.5).length, nm: BALMER.map(q => q.nm), E: BALMER.map(q => q.E) };
}
