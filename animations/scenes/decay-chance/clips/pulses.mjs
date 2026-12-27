// The same sample measured again and again: the count is never quite the same.
import { say, faded } from '../../../engine/pair.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { counter, bars } from '../../../engine/ballboard.mjs';
import { pulses, poissonP, count, rng } from '../../../engine/physics/chance.mjs';
import { MEAN } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.4, 8.8, 12.4]; const ALL = pulses(MEAN, 1000, 176), SHOW = ALL.slice(0, 5), TICKS = SHOW.map((n, i) => { const r = rng(70 + i); return Array.from({ length: n }, r).sort((a, b) => a - b); });

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, row = i => seg(s, i ? 3 + 0.45 * i : 0.8, i ? 3.45 + 0.45 * i : 2.6), now = SHOW.findIndex((_, i) => row(i) < 1), u = now < 0 ? 1 : row(now), seen = now < 0 ? SHOW[4] : TICKS[now].filter(v => v <= u).length, flash = now === 0 && TICKS[0].some(v => v <= u && u - v < 0.02); counter(e, { x: 470, y: 350, on: flash ? 1 : 0 }); say(e, 430, 365, String(now > 0 && u === 0 ? SHOW[now - 1] : seen), 60, P.ink);
  SHOW.forEach((n, i) => { const y = 545 + 74 * i, q = row(i); if (q <= 0) return; add('<path d="M' + 180 * k + ' ' + (y + 22) * k + 'h' + 640 * k + '" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '"/><path d="' + TICKS[i].filter(v => v <= q).map(v => 'M' + ((180 + 640 * v) * k).toFixed(1) + ' ' + (y + 22) * k + 'v' + -40 * k).join('') + '" stroke="' + P.main + '" stroke-width="' + 5 * k + '"/>'); if (q >= 1) say(e, 960, y + 16, String(n), 46, P.main, 'end'); }); if (s > 0.8) say(e, 180, 495, T.ten, 30, P.ink, 'start');
  const done = s < 5.8 ? 0 : s < 6 ? 5 : Math.round(5 + 995 * seg(s, 6, 8.2)), c = count(ALL.slice(0, done), 60), g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [4, 46], ylim: [0, 11], xlabel: T.count, ylabel: T.share, k, ticks: { x: [5, 15, 25, 35, 45].map(v => [v, String(v)]), y: [0, 5, 10].map(v => [v, String(v)]) } }); if (done) bars(e, g.tf, c.map((v, i) => [i, Math.min(11, (100 * v) / done)]).filter(q => q[0] > 4 && q[0] < 46), { w: 0.9, line: false, op: 0.7 }); add(g.axes); if (done) say(e, 1740, 370, done + ' ' + T.times, 38, P.accent, 'end');
  faded(e, seg(s, 9.4, 9.8), () => { for (let n = 8; n < 43; n++) add(dot(g.tf([n, 100 * poissonP(MEAN, n)]), P.main, k, 7)); add('<path d="M' + g.tf([20, 0])[0] + ' ' + g.tf([0, 9.2])[1] + 'H' + g.tf([30, 0])[0] + '" stroke="' + P.main + '" stroke-width="' + 7 * k + '"/>'); say(e, g.tf([31, 0])[0] / k, g.tf([0, 9.2])[1] / k + 12, '25 ± 5', 40, P.main, 'start'); say(e, 1460, 915, T.root, 44, P.main); }); const inside = ALL.filter(v => v >= 20 && v <= 30).length / 1000; return { show: SHOW, inside, mean: ALL.reduce((a, b) => a + b) / 1000 };
}
