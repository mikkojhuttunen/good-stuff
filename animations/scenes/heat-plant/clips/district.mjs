// The same fuel twice: a plant that makes only electricity, and one that also warms homes.
import { works, band } from '../../../engine/boiler.mjs';
import { house } from '../../../engine/plants.mjs';
import { stack } from '../../../engine/bars.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg } from '../../../engine/core.mjs';
import { plant, PLANT } from '../../../engine/physics/engines.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0.4, 3, 5.6, 8.4, 11.8]; const split = q => { const a = Math.round(100 * q.power), c = Math.round(100 * q.chimney); return [a, 100 - a - c, c]; }, A = split(plant(PLANT.sea)), B = split(plant(PLANT.homes));

export function draw(e) {
  const { P, k, T, s, add, dark } = e, c = [P.extra, P.accent, mix(P.ink, P.ground, 0.4)], row = (y, on, parts, homes) => { works(e, { x: 230, y, z: 1.1, t: s + (homes ? 1.3 : 0) }); if (on > 0) { band(e, [330, y - 95], [330 + 260 * on, y - 95], parts[0] * 1.3, P.extra); band(e, [330, y - 24], [330 + 260 * on, y - 24], parts[1] * 1.3, homes ? P.main : P.accent); say(e, 610, y - 84, T.power, 34, dark(P.extra), 'start'); if (homes) { for (let i = 0; i < 3; i++) add(house(P, { x: 810 + 95 * i, y: y + 14, w: 78, k, warm: on })); } else { add('<rect x="' + 620 * k + '" y="' + (y - 50) * k + '" width="' + 340 * k + '" height="' + 64 * k + '" fill="' + mix(P.accent, P.ground, 0.6) + '"/>'); say(e, 790, y - 6, T.sea + ' ' + PLANT.sea + ' °C', 34, P.ink); } } add('<path d="M' + 110 * k + ' ' + (y + 14) * k + 'H' + 1040 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); };
  row(520, seg(s, 1, 1.8), A, false); row(860, seg(s, 4, 4.8), B, true); if (s < 1) say(e, 620, 480, '?', 90, P.main); if (s < 3.6) say(e, 620, 820, '?', 90, P.main); faded(e, seg(s, 3.6, 4), () => say(e, 905, 915, T.water + ' ' + PLANT.homes + ' °C', 34, P.main));
  const U = 4.6, Y = 850, bar = (x, parts, ts, names, homes) => { add('<rect x="' + x * k + '" y="' + (Y - 100 * U) * k + '" width="' + 150 * k + '" height="' + 100 * U * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 3 * k + '" stroke-dasharray="' + 10 * k + ' ' + 8 * k + '"/>'); let y = 0; parts.forEach((v, i) => { faded(e, seg(s, ts[i], ts[i] + 0.5), () => { add(stack(x * k, (Y - y * U) * k, 150 * k, [{ v, fill: homes && i === 1 ? P.main : c[i], edge: P.ink, op: 0.75 }], U, k)); say(e, x + 75, Y - (y + v / 2) * U + 16, String(v), 44, P.ink); say(e, x + 165, Y - (y + v / 2) * U + 13, names[i], 30, P.ink, 'start'); }); y += v; }); say(e, x + 75, Y - 100 * U - 24, T.fuel + ' 100', 32, P.ink); }; bar(1100, A, [1.6, 1.9, 1.3], T.first, false); faded(e, seg(s, 3.6, 4), () => bar(1480, B, [6.2, 6.8, 5.9], T.second, true)); faded(e, seg(s, 9.4, 9.8), () => { say(e, 1175, 905, T.used + ' ' + A[0], 36, P.accent); say(e, 1555, 905, T.used + ' ' + (B[0] + B[1]), 36, P.main); }); return { A, B };
}
