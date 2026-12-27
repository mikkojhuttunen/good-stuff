// Two vacuum cleaners: the intensities add, the decibels do not.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { vacuum } from '../../../engine/sounds.mjs';
import { together } from '../../../engine/physics/sound.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.6, 7, 11];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, n = s < 1.2 ? 1 : s < 5.8 ? 2 : s < 8.2 ? 4 : 10, L = together(Array(n).fill(70)), known = n !== 2 || s > 3.8, z = n > 4 ? 0.78 : 1.15, W = n > 4 ? 172 : 250, H = n > 4 ? 190 : 230;
  for (let i = 0; i < n; i++) { const c = n > 4 ? 5 : 2, row = Math.floor(i / c), col = i % c, wide = Math.min(n, c); add(vacuum(P, { x: 530 + (col - (wide - 1) / 2) * W, y: (n > 2 ? 430 : 520) + row * H, z, k })); }
  say(e, 530, 770, n + ' ' + T.one[n > 1 ? 1 : 0], 38, P.ink); say(e, 530, 850, known ? fmt(L, 0) + ' dB' : '? dB', 64, P.main);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 10.8], ylim: [68, 82], xlabel: T.count, ylabel: T.level, k, ticks: { x: [1, 2, 4, 6, 8, 10].map(v => [v, String(v)]), y: [70, 73, 76, 80].map(v => [v, String(v)]) } });
  faded(e, seg(s, 3.8, 4.2), () => { add(g.axes); for (const q of [1, 2, 4, 10]) if (q <= n) add(dot(g.tf([q, together(Array(q).fill(70))]), P.main, k, 14)); }); faded(e, seg(s, 8.8, 9.2), () => { add(curve(Array.from({ length: 98 }, (_, i) => 1 + i / 10).map(q => [q, 70 + 10 * Math.log10(q)]), g.tf, P.main, 5, k)); say(e, 1460, 910, T.add, 34, P.ink); say(e, 1460, 960, T.same, 34, P.main); });
  if (s > 1.4 && s < 4.2) faded(e, seg(s, 1.4, 1.8) * (1 - seg(s, 3.6, 3.9)), () => { say(e, 1180, 400, T.guess, 36, P.ink, 'start'); ['140 dB', '73 dB', '70 dB'].forEach((q, i) => say(e, 1220, 470 + 60 * i, (i + 1) + '. ' + q, 38, P.ink, 'start')); }); return { n, L };
}
