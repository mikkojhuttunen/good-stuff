// On such a line a product is a sum of two lengths: the slide rule.
import { say, faded } from '../../../engine/pair.mjs';
import { place, line, hop } from '../../../engine/logscale.mjs';
import { seg, eio } from '../../../engine/core.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.9, 5, 7.2, 11]; const Y = 610, G = { x: 210, w: 1500, lo: 0, hi: 1 }, at = v => place(G, v), l = Math.log10;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, bar = (x, y, v, c, op = 1) => { add('<rect x="' + x * k + '" y="' + y * k + '" width="' + (at(v) - at(1)) * k + '" height="' + 56 * k + '" rx="' + 8 * k + '" fill="' + c + '" fill-opacity="' + op + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); };
  add(line(P, { x: G.x, y: Y, w: G.w, k })); for (let v = 1; v <= 10; v++) { add('<path d="M' + (at(v) * k).toFixed(1) + ' ' + (Y - 14) * k + 'v' + 28 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, at(v), Y + 58, String(v), 34, P.ink); }
  const a = seg(s, 1.1, 1.5), m = eio(seg(s, 3.1, 4.5)), last = seg(s, 8.2, 8.7), fade = 1 - last;
  faded(e, a * fade, () => { bar(at(1), 530, 2, P.accent); say(e, (at(1) + at(2)) / 2, 510, T.lg + ' 2 = ' + fmt(l(2), 3), 34, P.accent); const x = at(1) + (at(2) - at(1)) * m, y = 390 + 140 * m; bar(x, y, 3, P.extra); say(e, x + (at(3) - at(1)) / 2, y - 20, T.lg + ' 3 = ' + fmt(l(3), 3), 34, dark(P.extra)); });
  faded(e, seg(s, 4.5, 4.8) * fade, () => { add('<circle cx="' + at(6) * k + '" cy="' + Y * k + '" r="' + 15 * k + '" fill="' + P.main + '"/>'); say(e, 960, 760, '2 × 3 = 6', 46, P.main); }); faded(e, seg(s, 6.2, 6.6) * fade, () => { say(e, 960, 830, fmt(l(2), 3) + ' + ' + fmt(l(3), 3) + ' = ' + fmt(l(6), 3), 42, P.ink); say(e, 960, 900, T.sum, 44, P.main); });
  faded(e, last, () => { for (const v of [1, 2, 4]) { add(hop(P, { a: at(v), b: at(2 * v), y: Y + 60, k, h: 42 })); say(e, (at(v) + at(2 * v)) / 2, Y + 172, '× 2', 34, P.accent); } say(e, 960, 420, T.power, 44, P.main); say(e, 960, 490, '3 × ' + fmt(l(2), 3) + ' = ' + fmt(3 * l(2), 3), 40, P.ink); say(e, 960, 880, T.same, 34, P.ink); }); return { end: l(2) + l(3) * m, lg6: l(6), lg8: 3 * l(2) };
}
