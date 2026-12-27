// A residual-current device compares the current that leaves with the current that comes back.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { RCD } from '../../../engine/physics/safety.mjs';
import { hatch } from '../../../engine/surfaces.mjs';
import { stroke, box, disc, soft, choices, DEVICE, DASH } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const OUT = 8.7, Y = [400, 520], TRIP = 16.4;
export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, cut = s >= TRIP, leak = cut ? 0 : seg(s, 8.8, 9.6) * RCD.trip, on = !cut, col = c => (on ? c : P.ink); box(e, 300, 330, 230, 260, soft(P, P.extra, 0.15), 14); say(e, 415, 306, T.rcd, 32, dark(P.extra));
  for (const [i, y] of Y.entries()) { stroke(e, [[130, y], [330, y]], col(i ? P.accent : P.main), 8, i ? DASH(k) : ''); if (cut) stroke(e, [[330, y], [392, y - 42]], P.ink, 8); else stroke(e, [[330, y], [400, y]], i ? P.accent : P.main, 8); stroke(e, [[400, y], [870, y]], col(i ? P.accent : P.main), 8, i ? DASH(k) : ''); disc(e, 330, y, 7, P.ink, 0); disc(e, 400, y, 7, P.ink, 0); } add('<ellipse cx="' + 470 * k + '" cy="' + 460 * k + '" rx="' + 24 * k + '" ry="' + 98 * k + '" fill="none" stroke="' + dark(P.extra) + '" stroke-width="' + 11 * k + '"/>');
  DEVICE.washer(e, 950, 600, on, on ? s * 2.4 : 0); stroke(e, [[620, 600], [1300, 600]], P.ink, 4); add(hatch(P, [[620 * k, 600 * k], [1300 * k, 600 * k]], { k })); if (on) { arrow(e, [600, 372], [720, 372], P.main, 9); arrow(e, [720, 552], [600, 552], P.accent, 9); } say(e, 660, 346, T.outWord + ' ' + fmt(on ? OUT : 0, 2) + ' A', 32, P.main); say(e, 660, 594 - 100 + 8, T.backWord + ' ' + fmt(on ? OUT - leak : 0, 2) + ' A', 32, P.accent);
  if (leak > 0.001) { stroke(e, [[1035, 480], [1110, 500], [1130, 596]], P.main, 6, DASH(k)); arrow(e, [1130, 530], [1130, 594], P.main, 9); say(e, 1156, 520, T.leak, 30, P.main, 'start'); say(e, 1156, 560, fmt(leak * 1000, 0) + ' mA', 34, P.main, 'start'); }
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.rcd, 300, 720); faded(e, seg(s, 4.4, 4.9), () => say(e, 120, 710, T.compare, 36, dark(P.extra), 'start')); faded(e, seg(s, 10, 10.5), () => say(e, 120, 770, fmt(OUT, 2) + ' A − ' + fmt(OUT - RCD.trip, 2) + ' A = ' + fmt(RCD.trip, 2) + ' A', 40, P.main, 'start')); faded(e, seg(s, 13.4, 13.9), () => say(e, 120, 830, T.trip, 36, P.ink, 'start')); faded(e, seg(s, 17.4, 17.9), () => say(e, 120, 900, T.both, 36, P.accent, 'start')); return { leak, cut, out: OUT, back: OUT - leak };
}
