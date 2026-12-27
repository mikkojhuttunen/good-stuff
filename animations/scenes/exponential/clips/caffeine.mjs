// The same mathematics elsewhere: coffee in the afternoon. Equal times, equal factor.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded, rich, match } from '../../../engine/pair.mjs';
import { seg, poly } from '../../../engine/core.mjs';
import { COFFEE, left } from '../../../engine/physics/elsewhere.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.6, 6.4, 9.2, 12.6]; const { start, half, fast, slow, at, bed } = COFFEE, END = 17, H = bed - at, clock = h => String((at + h) % 24), line = (hf, end = END) => Array.from({ length: 121 }, (_, i) => (end * i) / 120).map(t => [t, left(start, t, hf)]);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 200 * k, y: 290 * k, w: 860 * k, h: 540 * k, xlim: [-0.9, END], ylim: [0, 195], xlabel: T.clock, ylabel: T.mg, k, ticks: { x: [0, 4, 8, 12, 16].map(v => [v, clock(v)]), y: [0, 45, 90, 180].map(v => [v, String(v)]) } }), spread = seg(s, 10.4, 11.2);
  if (spread > 0) add('<path d="' + poly([...line(slow), ...line(fast).reverse()].map(g.tf)) + 'Z" fill="' + P.main + '" fill-opacity="' + 0.16 * spread + '"/>');
  [0, 1, 2, 3, 4].forEach(i => faded(e, i ? seg(s, 0.9 + 0.55 * i, 1.2 + 0.55 * i) : 1, () => { const [a, b] = g.tf([i * half, left(start, i * half, half)]), z = g.tf([0, 0])[1]; add('<rect x="' + (a - 26 * k) + '" y="' + b + '" width="' + 52 * k + '" height="' + (z - b) + '" fill="' + (P.lens || P.accent) + '" stroke="' + (P.lensEdge || P.accent) + '" stroke-width="' + 2.5 * k + '"/>'); if (i && i < 4) say(e, g.tf([i * half - 1.7, 0])[0] / k, g.tf([0, left(start, (i - 0.5) * half, half)])[1] / k - 34, T.half, 34, dark(P.extra)); })); add(g.axes);
  const c = seg(s, 4.4, 6); if (c > 0) add(curve(line(half, END * c), g.tf, P.main, 6, k)); const y = left(start, H, half);
  faded(e, seg(s, 7, 7.5), () => { const q = g.tf([H, y]); add(dotted([g.tf([H, 0]), g.tf([H, 185])], P.ink, k, 4), dot(q, dark(P.extra), k, 14)); say(e, g.tf([H, 0])[0] / k + 14, 330, T.bed, 32, P.ink, 'start'); });
  match(e, { x: 700, y: 372, rows: T.match }, seg(s, 5, 5.5));
  say(e, 1180, 340, T.cups, 34, P.ink, 'start'); say(e, 1180, 400, start + ' mg', 52, P.accent, 'start'); faded(e, seg(s, 2.8, 3.2), () => { say(e, 1180, 490, T.halves, 34, P.ink, 'start'); say(e, 1180, 545, half + ' h', 48, dark(P.extra), 'start'); });
  faded(e, seg(s, 5.6, 6), () => rich(e, 1180, 635, ['f(t) = ' + start + ' ' + T.times + ' 0' + (o.lang === 'fi' ? ',' : '.') + '5', ['t/' + half]], 44, P.main, 'start')); faded(e, seg(s, 8, 8.5), () => { say(e, 1180, 725, T.atBed, 34, P.ink, 'start'); say(e, 1180, 785, fmt(y, 0) + ' mg', 56, P.main, 'start'); }); faded(e, spread, () => { say(e, 1180, 870, T.people, 34, P.ink, 'start'); say(e, 1180, 922, fmt(left(start, H, fast), 0) + ' – ' + fmt(left(start, H, slow), 0) + ' mg', 44, P.main, 'start'); }); return { y, low: left(start, H, fast), high: left(start, H, slow), steps: H / half };
}
