// Twice the distance: a quarter of the intensity, six decibels less.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { speaker, arcs, head } from '../../../engine/sounds.mjs';
import { atDistance } from '../../../engine/physics/sound.mjs';
import { seg, eio } from '../../../engine/core.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.6, 8.2, 12]; const PX = 85, STOPS = [[1, 2.6], [3.7, 5.2], [6.3, 7.8]];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, r = 2 ** STOPS.reduce((q, [a, b]) => q + eio(seg(s, a, b)), 0), L = atDistance(80, r), x = 210 + PX * r, f = 1 / (r * r); add(speaker(P, { x: 150, y: 480, z: 0.95, k }), arcs(P, { x: 150, y: 480, t: s * 0.9, n: 7, gap: 105, half: 0.165, stop: x - 170, fade: true, k }), head(P, { x: x + 40, y: 480, z: 0.95, k }));
  add('<path d="M' + 210 * k + ' ' + 610 * k + 'H' + x * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); for (const q of [210, x]) add('<path d="M' + q * k + ' ' + 596 * k + 'v' + 28 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, (210 + x) / 2, 660, fmt(r, r % 1 > 0.01 && r % 1 < 0.99 ? 1 : 0) + ' m', 36, P.ink);
  say(e, 200, 770, T.share, 34, P.ink, 'start'); say(e, 900, 770, f > 0.999 ? '1' : '1/' + fmt(1 / f, 0), 40, P.accent, 'end'); say(e, 200, 845, T.level, 34, P.ink, 'start'); say(e, 900, 845, fmt(L, 0) + ' dB', 48, P.main, 'end');
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [-0.25, 3.3], ylim: [56, 84], xlabel: T.metres, ylabel: T.level, k, ticks: { x: [0, 1, 2, 3].map(v => [v, String(2 ** v)]), y: [62, 68, 74, 80].map(v => [v, String(v)]) } }), u = Math.log2(r); add(g.axes, curve([[0, 80], [u, L]], g.tf, P.main, 6, k)); for (const q of [0, 1, 2, 3]) if (u >= q - 1e-6) add(dot(g.tf([q, atDistance(80, 2 ** q)]), P.main, k, 13)); add(dot(g.tf([u, L]), P.main, k, 13)); [1, 2, 3].forEach(q => { if (u >= q - 1e-6) { const p = g.tf([q - 0.5, atDistance(80, 2 ** (q - 0.5))]); say(e, p[0] / k + 16, p[1] / k - 12, '−6 dB', 32, P.accent, 'start'); } });
  faded(e, seg(s, 9.6, 10), () => { say(e, 1460, 910, T.sphere, 32, P.ink); say(e, 1460, 957, T.room, 32, P.main); }); return { r, L, f };
}
