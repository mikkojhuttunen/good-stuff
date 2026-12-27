// A pulse comes to the end of the rope: a fixed end turns it upside down, a free end does not.
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, r1 } from '../../../engine/core.mjs';
import { hatch } from '../../../engine/surfaces.mjs';
import { pulse, atEnd } from '../../../engine/physics/superposition.mjs';
import { rope, path, spot, LONG } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 4.7, 6.75, 11.2, 13.2]; const E = 1000, W = 160, V = 190, H = 135, Y = 580, X0 = 130, X1 = 1820;

export function draw(e) {
  const { P, k, T, s, add, fmt } = e, part = s < 5 ? 0 : s < 9 ? 1 : 2, at = [2.6, 7.3, 11.2][part], q = ((at - s) * V) / W, sign = part === 2 ? 1 : -1, show = [1 - seg(s, 4.8, 5), seg(s, 5, 5.3) * (1 - seg(s, 8.7, 9)), seg(s, 9, 9.3)][part], back = q < 0;
  faded(e, show, () => { if (part === 2) { path(e, [[E, 230], [E, 860]], P.ink, 10); } else { path(e, [[E, 300], [E, 860]], P.ink, 8); add(hatch(P, [[E * k, 300 * k], [E * k, 860 * k]], { k, side: -1 })); } rope(e, x => atEnd((x - E) / W, q, sign), X0, E, Y, H, P.accent, 10); const y = Y - H * atEnd(0, q, sign); if (part === 2) add('<ellipse cx="' + r1(E * k) + '" cy="' + r1(y * k) + '" rx="' + 22 * k + '" ry="' + 11 * k + '" fill="none" stroke="' + P.main + '" stroke-width="' + 7 * k + '"/>'); else spot(e, E, Y, P.main, 11);
    const c = E - Math.abs(q) * W, up = back && sign < 0 ? -1 : 1; if (Math.abs(q) > 0.75) { const yy = Y - up * (H + 40); arrow(e, back ? [c + 48, yy] : [c - 48, yy], back ? [c - 48, yy] : [c + 48, yy], P.accent, 9); }
    if (part > 0) { rope(e, x => sign * pulse((x - E) / W - q), E + (part === 2 ? 26 : 34), X1, Y, H, P.main, 6, LONG(k)); if (!back) { const m = E + q * W, yy = Y - sign * (H + 40); if (q > 0.5) arrow(e, [m + 48, yy], [m - 48, yy], P.main, 9); } faded(e, 1 - seg(-q, 0.2, 0.6), () => { say(e, 1450, 370, T.mirror[0], 34, P.main); say(e, 1450, 416, T.mirror[1], 34, P.main); }); } });
  say(e, 560, 330, part === 2 ? T.free : T.fixed, 40, P.ink); return { end: atEnd(0, q, sign), q, sign, back };
}
