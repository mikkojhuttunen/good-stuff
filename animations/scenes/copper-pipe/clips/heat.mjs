// Where does the energy go? The plug gains speed, the magnet warms the pipe.
import { stack, baseline } from '../../../engine/bars.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { SET, energy, warming, massOf, G, finalSpeed, freeTime, fallTime, drop } from '../../../engine/physics/eddy.mjs';
import { pipe, falling, plug } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3, 6.4, 9.6, 12.6]; const Y0 = 372, Y1 = 812, X = [280, 620], E0 = energy() * 1000, SPAN = Y1 - Y0;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, a = drop(freeTime(SET.h) * seg(s, 1.2, 2.9), { ...SET, sigma: 0 }) / SET.h, b = drop(fallTime() * seg(s, 3.8, 9.2)) / SET.h, hot = dark(P.extra); X.forEach((x, i) => { const u = i ? b : a; pipe(e, { x, y0: Y0, y1: Y1, r: 48, w: 14 }); if (i && u > 0.02) for (const v of [-1, 1]) add('<rect x="' + (v < 0 ? x - 62 : x + 48) * k + '" y="' + Y0 * k + '" width="' + 14 * k + '" height="' + SPAN * u * k + '" fill="' + P.main + '" fill-opacity=".65"/>'); (i ? falling : plug)(e, x, Y0 - 30 + (SPAN + 60) * u, 74, 74); say(e, x, 262, T.what[i], 32, P.ink); });
  const Yb = 800, U = 4.4, bars = [[930, a, 1 - a, a, 0], [1290, b, 1 - b, 0, b]]; bars.forEach(([x, , pot, kin, heat], i) => { add(stack(x * k, Yb * k, 150 * k, [{ v: heat * E0, fill: P.main, edge: P.ink, op: 0.8 }, { v: kin * E0, fill: P.extra, edge: P.ink, op: 0.8 }, { v: pot * E0, fill: P.lens || P.accent, edge: P.ink, op: 1 }], U, k)); add(baseline(P, (x - 40) * k, (x + 190) * k, Yb * k, k)); say(e, x + 75, 850, T.what[i], 32, P.ink); });
  [[T.kinds[0], P.lens || P.accent, 0], [T.kinds[1], P.extra, 1.8], [T.kinds[2], P.main, 5]].forEach(([w, c, t], i) => faded(e, i ? seg(s, t, t + 0.5) : 1, () => { add('<rect x="' + 1530 * k + '" y="' + (356 + 62 * i) * k + '" width="' + 34 * k + '" height="' + 34 * k + '" fill="' + c + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, 1580, 384 + 62 * i, w, 32, P.ink, 'start'); })); say(e, 1170, 330, fmt(E0 / 1000, 1) + ' J', 40, P.accent); faded(e, seg(s, 9, 9.4), () => { say(e, 1530, 620, T.power, 32, P.ink, 'start'); say(e, 1530, 672, 'P = G v = ' + fmt(massOf() * G * finalSpeed() * 1000, 0) + ' mW', 36, P.main, 'start'); }); faded(e, seg(s, 10.8, 11.3), () => { say(e, 1530, 752, T.warm, 32, P.ink, 'start'); say(e, 1530, 806, fmt(warming(), 4) + ' °C', 42, hot, 'start'); }); return { E0, a, b, warm: warming(), mW: massOf() * G * finalSpeed() * 1000, share: (massOf() * finalSpeed() ** 2) / 2 / energy() };
}
