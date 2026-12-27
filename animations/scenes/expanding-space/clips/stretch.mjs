// Space stretches while light is on its way, and the wave stretches with it.
import { mesh, wave, spiral } from '../../../engine/cosmos.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { colourOf } from '../../../engine/levels.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.6, 6, 8.8, 12.6]; const T0 = 2, T1 = 8.4, CELL = 100, XA = 190, FAR = 7, Y = 560, NM = 480, scaleAt = s => 1 + seg(s, T0, T1), LEN = 1.7, START = FAR - LEN - 0.7, END = 0.32;   // where the front of the wave is in the grid, in cells

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, a = scaleAt(s), cell = CELL * a, XB = XA + FAR * cell, chi = START - (START - END) * Math.log2(a), nm = NM * a, col = nm < 700 ? colourOf(P, nm) : mix(P.main, P.ink, 0.45); mesh(e, { x: XA, y: Y, cell, x0: 110, x1: 1810, y0: 330, y1: 790 }); spiral(e, XA, Y, 44, 0.4, P.accent); spiral(e, XB, Y, 44, 2, P.main); say(e, XA, 300, T.we, 34, P.accent); say(e, Math.min(XB, 1640), 300, T.other, 34, P.main);
  wave(e, XA + chi * cell, XA + (chi + LEN) * cell, Y, { waves: 5, amp: 38, color: col, width: 7 });
  say(e, 560, 870, T.size + ' ' + fmt(a, 2), 42, P.ink); say(e, 1290, 870, T.length + ' ' + Math.round(nm / 10) * 10 + ' nm', 42, nm < 700 ? col : dark(P.main)); faded(e, seg(s, 8.8, 9.2), () => { add('<rect x="' + 480 * k + '" y="' + 390 * k + '" width="' + 960 * k + '" height="' + 340 * k + '" rx="' + 20 * k + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); wave(e, 560, 560 + LEN * CELL * 1.5, 480, { waves: 5, amp: 34, color: colourOf(P, NM) }); say(e, 1130, 492, T.sent + ' ' + NM + ' nm', 36, P.ink); wave(e, 560, 560 + LEN * CELL * 3, 640, { waves: 5, amp: 34, color: mix(P.main, P.ink, 0.45) }); say(e, 1255, 652, T.got + ' ' + 2 * NM + ' nm', 36, P.ink); }); return { a, nm, front: chi };
}
