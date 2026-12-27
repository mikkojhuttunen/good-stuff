// Heat after shutdown: the chain reaction stops in seconds, but the fission products go on decaying.
import { vessel } from '../../../engine/nuclei.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { OL3, afterheat, boilOff } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 5, 7.6, 11]; const STOP = 0.8, TICK = [0, Math.log10(60), Math.log10(3600), Math.log10(86400), Math.log10(30 * 86400)];   // log of seconds
const place = s => TICK[0] + (TICK[1] - TICK[0]) * 0 + [[1.2, 2.2, 0, 2], [3.6, 4.8, 2, 3], [9.4, 10.6, 3, 4]].reduce((q, [a, b, i, j]) => q + (TICK[j] - TICK[i]) * eio(seg(s, a, b)), 0);

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, off = seg(s, 0.2, STOP), L = place(s), t = 10 ** L, share = s < STOP ? 1 - (1 - afterheat(1)) * off : afterheat(t), MW = (OL3.thermal * share) / 1e6, glow = Math.min(1, 0.25 + share * 6);
  add(vessel(P, { x: 480, y: 800, k, z: 1.25, rods: 0.15 + 0.85 * off, hot: glow })); say(e, 480, 850, off < 0.5 ? T.running : T.stopped, 36, P.ink);
  for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { const x = 480 + d * (170 + 48 * i), op = i ? Math.min(1, share * 14 - i * 0.05) * 0.9 : 0.9; faded(e, op, () => add(path(P, Array.from({ length: 21 }, (_, j) => [x + 12 * Math.sin(j * 0.9 + s * 3 + i), 440 + j * 13]), { k, width: 5, color: P.main }))); }
  say(e, 480, 925, fmt(MW, 0) + ' MW', 56, P.main);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 6.6], ylim: [0, 7], xlabel: T.since, ylabel: T.left, k, ticks: { x: TICK.map((v, i) => [v, T.marks[i]]), y: [0, 2, 4, 6].map(v => [v, String(v)]) } }); add(g.axes); if (s >= STOP) { if (L > 0.02) add(curve(Array.from({ length: 81 }, (_, i) => (L * i) / 80).map(u => [u, 100 * afterheat(10 ** u)]), g.tf, P.main, 6, k)); const p = g.tf([L, 100 * share]); add(dot(p, P.main, k, 14)); say(e, p[0] / k + 22, p[1] / k - 22, fmt(100 * share, 1) + ' %', 38, P.main, 'start'); }
  const w = boilOff(OL3.thermal * share); faded(e, seg(s, 6, 6.6), () => { say(e, 1470, 910, T.boils + ' ' + fmt(w, 0) + ' ' + T.each, 34, P.accent); say(e, 1470, 950, T.noCooling, 26, P.ink); }); return { t, share, MW, water: w };
}
