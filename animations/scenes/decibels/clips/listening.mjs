// Three decibels more: half the time.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { head } from '../../../engine/sounds.mjs';
import { safeHours } from '../../../engine/physics/sound.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 4.8, 7.2, 10.5]; const ROWS = [[80, 0], [83, 1.6], [90, 3.8], [100, 6]];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e; add(head(P, { x: 540, y: 380, z: 1.35, k, phones: true })); say(e, 670, 400, T.child, 32, P.main, 'start');
  const time = h => (h >= 1 ? fmt(h, 0) + ' h' : T.about + ' ' + Math.round(h * 6) * 10 + ' min'), on = ROWS.map(([, t]) => (t ? seg(s, t, t + 0.4) : 1)); say(e, 250, 585, T.levelShort, 30, P.ink); say(e, 420, 585, T.week, 30, P.ink, 'start');
  ROWS.forEach(([L], i) => faded(e, on[i], () => { const h = safeHours(L), y = 625 + 78 * i; say(e, 250, y + 36, L + ' dB', 40, P.main); add('<rect x="' + 420 * k + '" y="' + y * k + '" width="' + Math.max(4, h * 9) * k + '" height="' + 46 * k + '" fill="' + P.accent + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, 440 + h * 9, y + 36, time(h), 38, P.ink, 'start'); }));
  const lg = Math.log10, g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [77, 103], ylim: [-1, 2], xlabel: T.level, ylabel: T.hours, k, ticks: { x: [80, 90, 100].map(v => [v, String(v)]), y: [-1, 0, 1, 2].map(v => [v, v < 0 ? fmt(0.1, 1) : String(10 ** v)]) } }); add(g.axes); ROWS.forEach(([L], i) => faded(e, on[i], () => add(dot(g.tf([L, lg(safeHours(L))]), P.main, k, 15))));
  faded(e, seg(s, 8.2, 8.6), () => { add(curve([[80, lg(40)], [102, lg(safeHours(102))]], g.tf, P.main, 5, k)); say(e, 1460, 912, T.rule, 32, P.ink); say(e, 1460, 957, T.plugs, 32, P.main); }); return { h: ROWS.map(([L]) => safeHours(L)) };
}
