// From equal differences to equal factors: the same four numbers on two kinds of line.
import { say, faded, rich } from '../../../engine/pair.mjs';
import { place, line, mark, hop } from '../../../engine/logscale.mjs';
import { seg, eio } from '../../../engine/core.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 4, 5.6, 7.6, 11]; const Y = 590, N = [[1, 60], [10, 125], [100, 60], [1000, 60]];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, m = eio(seg(s, 1.4, 3.6)), g = { x: 200, w: 1500, lo: 0, hi: 3, share: m }, at = v => place(g, v); add(line(P, { x: 200, y: Y, w: 1500, k }));
  faded(e, 1 - 2 * m, () => { for (const v of [0, 250, 500, 750]) { add('<path d="M' + (200 + 1.5 * v) * k + ' ' + (Y - 8) * k + 'v' + 16 * k + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, 200 + 1.5 * v, Y + 55, String(v), 30, P.ink); } say(e, 950, 720, T.equalStep, 36, P.ink); });
  for (const [v, up] of N) { const u = up + (60 - up) * m; add(mark(P, { x: at(v), y: Y, k, up: u })); say(e, at(v), Y - u - 16, String(v), 40, P.main); }
  faded(e, seg(s, 3.5, 3.9), () => { for (const v of [1, 10, 100]) { add(hop(P, { a: at(v), b: at(10 * v), y: Y, k, h: 40 })); say(e, (at(v) + at(10 * v)) / 2, Y + 110, '× 10', 36, P.accent); } });
  faded(e, seg(s, 4.8, 5.2), () => { N.forEach(([v], i) => say(e, at(v), 765, T.lg + ' ' + v + ' = ' + i, 38, P.ink)); say(e, 950, 840, T.count, 34, P.ink); });
  faded(e, seg(s, 6.5, 6.9), () => { for (const v of [2, 5]) { add(mark(P, { x: at(v), y: Y, k, up: 40, r: 10, color: dark(P.extra) })); say(e, at(v), Y - 55, String(v), 34, dark(P.extra)); } say(e, 200, 380, T.lg + ' 2 = ' + fmt(Math.log10(2), 2), 40, dark(P.extra), 'start'); say(e, 560, 380, T.lg + ' 5 = ' + fmt(Math.log10(5), 2), 40, dark(P.extra), 'start'); });
  faded(e, seg(s, 9, 9.4), () => rich(e, 1720, 380, T.def, 44, P.main, 'end')); return { share: m, x10: (at(10) - 200) / 1500, lg2: Math.log10(2) };
}
