// The formula holds for any nucleus with one electron. A second electron breaks it.
import { nmX } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { scale, band, BOX } from '../draw.mjs';
import { electron } from '../../../engine/levels.mjs';
import { VIS, HEION, HELIUM } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.2, 6.4, 8.8];

export function draw(e) {
  const { P, k, T, s, add } = e, rows = [[330, 'H', 1, 1, T.formula1], [530, 'He⁺', 2, 1, T.formula2], [730, 'He', 2, 2, T.noFormula]], show = [1, seg(s, 1, 1.8), seg(s, 5, 5.8)], join = seg(s, 3, 3.8);
  rows.forEach(([y, name, Z, n, note], i) => faded(e, show[i], () => { for (const r of [84, 66, 46]) add('<circle cx="' + r1(200 * k) + '" cy="' + r1((y + 60) * k) + '" r="' + r1(r * k) + '" fill="' + P.accent + '" fill-opacity=".09"/>'); for (let j = 0; j < Z; j++) add('<circle cx="' + r1((200 + (Z > 1 ? 26 * j - 13 : 0)) * k) + '" cy="' + r1((y + 60) * k) + '" r="' + r1(19 * k) + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); for (let j = 0; j < n; j++) { const g = -0.7 + Math.PI * j; add(electron(P, { x: 200 + 56 * Math.cos(g), y: y + 60 + 56 * Math.sin(g), k })); } say(e, 330, y + 52, name, 50, P.ink, 'start'); say(e, 330, y + 104, note, 32, P.accent, 'start'); band(e, y, 120, { lines: i === 0 ? VIS : i === 1 ? HEION.map(q => q.nm) : HELIUM }); }));
  if (join > 0) for (const nm of VIS) add('<path d="M' + r1(nmX(BOX, nm) * k) + ' ' + r1(453 * k) + 'V' + r1(527 * k) + '" stroke="' + P.main + '" stroke-opacity="' + join + '" stroke-width="' + r1(4 * k) + '" stroke-dasharray="' + r1(3 * k) + ' ' + r1(11 * k) + '" stroke-linecap="round"/>'); scale(e, 850); return { shared: VIS.filter(nm => HEION.some(q => Math.abs(q.nm - nm) < 0.5)).length, ions: HEION.length };
}
