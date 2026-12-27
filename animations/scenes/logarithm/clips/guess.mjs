// The same mathematics elsewhere: guess the word. Every yes or no halves the dictionary, and the logarithm counts the halvings.
import { say, faded, match } from '../../../engine/pair.mjs';
import { place, line, hop } from '../../../engine/logscale.mjs';
import { seg } from '../../../engine/core.mjs';
import { bits, questions } from '../../../engine/physics/elsewhere.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.6, 7.4, 9.6, 12.6]; const N = 100000, Q = questions(N), G = { x: 200, w: 1500, lo: 0, hi: 5 }, at = v => place(G, v), Y = 625, sep = v => String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1 ');

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, l = Math.log10, first = seg(s, 1.2, 3), n = Math.min(5, first * 5), many = seg(s, 4.8, 7.2) * Q, W = 1500;
  let a = 0, b = 1; for (let i = 0; i < Math.floor(n + 1e-9); i++) { const m = (a + b) / 2; if ([1, 0, 1, 1, 0][i]) a = m; else b = m; }
  add('<rect x="' + 200 * k + '" y="' + 330 * k + '" width="' + W * k + '" height="' + 90 * k + '" rx="' + 8 * k + '" fill="' + P.accent + '" fill-opacity=".14" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/><rect x="' + (200 + W * a) * k + '" y="' + 330 * k + '" width="' + W * (b - a) * k + '" height="' + 90 * k + '" fill="' + P.main + '" fill-opacity=".8"/>'); say(e, 208, 312, T.a, 34, P.ink, 'start'); say(e, 1692, 312, T.z, 34, P.ink, 'end'); say(e, 950, 312, T.book, 34, P.ink);
  faded(e, seg(s, 1, 1.3), () => { const m = 200 + (W * (a + b)) / 2, y = 430; add('<path d="M' + m * k + ' ' + y * k + 'l' + -16 * k + ' ' + 28 * k + 'h' + 32 * k + 'Z" fill="' + dark(P.extra) + '"/>'); say(e, 200, 500, T.ask, 34, dark(P.extra), 'start'); say(e, 950, 500, T.asked + ' ' + Math.floor(n + 1e-9), 34, P.ink); say(e, 1700, 500, T.leftWords + ' ' + sep(Math.round(N * (b - a))), 36, P.main, 'end'); });
  faded(e, seg(s, 4.2, 4.6), () => { add(line(P, { x: G.x, y: Y, w: G.w, k })); [0, 1, 2, 3, 4, 5].forEach(i => { const x = at(10 ** i); add('<path d="M' + x * k + ' ' + (Y - 12) * k + 'v' + 24 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, x, Y - 28, sep(10 ** i), 32, P.ink); }); for (let i = 0; i < Math.floor(many + 1e-9); i++) { const u = N / 2 ** i, v = Math.max(0.7, u / 2); add(hop(P, { a: at(u), b: at(v), y: Y, k, h: 22, color: P.accent })); if ([4, 9, 14, 16].includes(i)) say(e, (at(u) + at(v)) / 2, Y + 74, String(i + 1), 28, P.accent); } if (many >= 1) say(e, 950, Y + 122, T.step + ' ' + fmt(l(2), 3) + (many >= Q ? ', ' + Q + ' ' + T.pieces : ''), 34, dark(P.extra)); });
  match(e, { x: 1480, y: 795, rows: T.match }, seg(s, 6.2, 6.7)); faded(e, seg(s, 8, 8.5), () => { say(e, 200, 850, T.lg + ' 100 000 / ' + T.lg + ' 2 = 5 / ' + fmt(l(2), 3) + ' = ' + fmt(bits(N), 1), 44, P.ink, 'start'); say(e, 1040, 850, '→ ' + Q + ' ' + T.questions, 48, P.main, 'start'); }); faded(e, seg(s, 10.6, 11.1), () => say(e, 200, 925, T.million + ' ' + questions(10 * N) + ' ' + T.questions, 40, dark(P.extra), 'start')); return { Q, exact: bits(N), more: questions(10 * N), left: N * (b - a) };
}
