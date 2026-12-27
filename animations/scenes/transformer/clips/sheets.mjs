// Beyond the core course: why the iron is cut into sheets.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { stackOf } from '../../../engine/network.mjs';
import { sheets } from '../../../engine/physics/transmission.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.4, 7.8, 11.2];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 2 ? 1 : s < 4.4 ? 2 : s < 6.8 ? 4 : 8, loss = 100 * sheets(n); stackOf(e, { x: 540, y: 530, w: 400, h: 400, n, turn: s * 2 }); say(e, 540, 300, T.cut, 30, P.ink); say(e, 540, 800, n + ' ' + T.sheet[n > 1 ? 1 : 0], 38, P.ink); say(e, 540, 870, T.heat + ' ' + fmt(loss, loss < 10 ? 1 : 0) + ' %', 46, P.main); say(e, 220, 545, T.eddy[0], 30, P.main); say(e, 220, 585, T.eddy[1], 30, P.main);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 8.6], ylim: [0, 110], xlabel: T.sheetsX, ylabel: T.heatY, k, ticks: { x: [1, 2, 4, 8].map(v => [v, String(v)]), y: [0, 25, 50, 100].map(v => [v, String(v)]) } }); add(g.axes); faded(e, seg(s, 8.8, 9.2), () => { add(curve(Array.from({ length: 78 }, (_, i) => 0.96 + i * 0.098).map(q => [q, Math.min(110, 100 / (q * q))]), g.tf, P.main, 5, k)); say(e, 1460, 912, T.thin, 34, P.ink); }); for (const q of [1, 2, 4, 8]) if (q <= n) add(dot(g.tf([q, 100 * sheets(q)]), P.main, k, 15)); return { n, loss };
}
