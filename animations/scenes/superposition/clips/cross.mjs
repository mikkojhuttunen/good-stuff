// Two pulses on a rope go through each other. Where they meet, the heights add.
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { dotted } from '../../../engine/board.mjs';
import { pulse, crossing } from '../../../engine/physics/superposition.mjs';
import { rope, path, spot, LONG } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.2, 5.6, 9.6, 12.4]; const C = 700, W = 150, V = 130, H = 115, X = [150, 1250];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, two = s >= 6.5, sign = two ? -1 : 1, q = ((two ? 9.6 : 3.2) - s) * V / W, show = two ? seg(s, 6.5, 7) : 1 - seg(s, 6.1, 6.5), y = 500, y2 = 800;
  faded(e, show, () => { add(dotted([[C * k, 270 * k], [C * k, 940 * k]], P.ink, k, 3)); rope(e, x => crossing((x - C) / W, q, sign), ...X, y, H, P.ink, 10); { const px = C + 1.05 * W, m = y - H * crossing(1.05, q, sign); path(e, [[px, y - H - 14], [px, sign < 0 ? y + H + 14 : y]], P.extra, 3, 'stroke-opacity=".7"'); spot(e, px, m, P.extra, 14); } rope(e, x => pulse((x - C) / W + q), ...X, y2, H, P.accent, 6); rope(e, x => sign * pulse((x - C) / W - q), ...X, y2, H, P.main, 6, LONG(k));
    if (Math.abs(q) > 0.7) { arrow(e, [C - q * W - 45, y2 - H - 34], [C - q * W + 45, y2 - H - 34], P.accent, 9); const top = sign > 0 ? y2 - H - 34 : y2 + H + 34; arrow(e, [C + q * W + 45, top], [C + q * W - 45, top], P.main, 9); }
    if (two) faded(e, 1 - Math.min(1, Math.abs(q) * 3.2), () => { for (const u of [-0.55, -0.3, 0.3, 0.55]) { const z = 210 * u * Math.exp(-4 * u * u); arrow(e, [C + u * W, y], [C + u * W, y - z * 1.6], P.main, 8); } }); });
  say(e, 1310, y + 10, T.rope, 36, P.ink, 'start'); say(e, 1310, y2 - 30, T.first, 34, P.accent, 'start'); say(e, 1310, y2 + 24, T.second, 34, P.main, 'start');
  const a = 10 * pulse(q), b = sign * a; faded(e, seg(s, 11.2, 11.7) + seg(s, 4.6, 5) * (1 - seg(s, 6.1, 6.5)), () => say(e, 1310, 340, T.point, 34, dark(P.extra), 'start')); faded(e, show * seg(1 - Math.abs(q), 0.1, 0.5), () => say(e, 1310, 610, T.middle + ' ' + fmt(a, 0) + (sign > 0 ? ' + ' : ' − ') + fmt(a, 0) + ' = ' + fmt(sign > 0 ? 2 * Math.round(a) : 0, 0) + ' cm', 34, P.ink, 'start')); return { mid: a + b, a, b, q };
}
