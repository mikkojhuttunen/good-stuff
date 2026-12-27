// A listener walks past two loudspeakers that play the same tone.
import { speaker } from '../../../engine/sounds.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { SPEAKERS, dist, gapAt, loudness, quietAt, placeOf, wavelength } from '../../../engine/physics/superposition.mjs';
import { path, spot, LONG } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3, 6, 9, 12.6]; const U = 150, O = [230, 650], Q = quietAt(1), L = placeOf(wavelength()), END = 2.2;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, y = Q * eio(seg(s, 3.6, 5.2)) + (L - Q) * eio(seg(s, 6.6, 8.2)) + (END - L) * eio(seg(s, 9.8, 11.6)), p = [O[0] + SPEAKERS.away * U, O[1] - y * U], [r1, r2] = dist(y), loud = loudness(y);
  path(e, [[p[0], O[1] - END * U - 20], [p[0], O[1] + 170]], P.ink, 4, LONG(k)); path(e, [[O[0] + 40, O[1] - U], p], P.accent, 6); path(e, [[O[0] + 40, O[1] + U], p], P.main, 6, LONG(k)); add(speaker(P, { x: O[0], y: O[1] - U, z: 0.8, k }), speaker(P, { x: O[0], y: O[1] + U, z: 0.8, k, color: P.main })); spot(e, ...p, dark(P.extra), 22); path(e, [[O[0] - 90, O[1] - U], [O[0] - 90, O[1] + U]], P.ink, 4); say(e, O[0] - 104, O[1] + 12, '2 m', 34, P.ink, 'end');
  say(e, p[0] + 34, p[1] - 14, T.listener, 32, dark(P.extra), 'start'); faded(e, seg(s, 1.4, 1.9), () => { say(e, 530, 880, fmt(r1, 2) + ' m', 36, P.accent, 'end'); say(e, 590, 880, fmt(r2, 2) + ' m', 36, P.main, 'start'); say(e, 560, 930, T.gap + ' ' + fmt((r2 - r1) * 100, 0) + ' cm', 38, P.ink); });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 2.3], ylim: [0, 1.15], xlabel: T.place, ylabel: T.loud, k, ticks: { x: [0, 0.5, 1, 1.5, 2].map(v => [v, fmt(v, 1)]), y: [[0, '0'], [1, '1']] } }); add(g.axes); const n = Math.max(1, Math.round(y / 0.02)); faded(e, seg(s, 1.4, 1.9), () => { add(curve(Array.from({ length: n + 1 }, (_, i) => (y * i) / n).map(v => [v, loudness(v)]), g.tf, P.accent, 6, k), dot(g.tf([y, loud]), dark(P.extra), k, 16)); say(e, 1480, 915, T.tone, 34, P.ink); }); return { y, gap: r2 - r1, loud, Q, L };
}
