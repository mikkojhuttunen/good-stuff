// The chain reaction: how many of the new neutrons split a nucleus again?
import { neutron, caught, burst } from '../../../engine/nuclei.mjs';
import { say, faded, rich } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { path } from '../../../engine/orbits.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { chain } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0.2, 3, 6, 8.6, 10.8]; const G = 5, gx = g => 200 + g * 170, gy = (g, i) => 580 + (i - (2 ** g - 1) / 2) * (560 / 2 ** g), KS = [[1.1, 'main', ''], [1, 'ink', '16 9'], [0.9, 'accent', '3 11']];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, gen = 1 + Math.min(4, Math.max(0, s) / 0.55), one = seg(s, 3.7, 4.3), nuc = (x, y, r) => add('<circle cx="' + x * k + '" cy="' + y * k + '" r="' + r * k + '" fill="' + mix(P.extra, P.ground, 0.6) + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>', r > 15 ? burst(P, { x, y, r: r * 1.9, k, n: 10, from: 0.7 }) : '');
  faded(e, 1 - one, () => { for (let g = 0; g < G; g++) for (let i = 0; i < 2 ** g; i++) { const u = seg(gen, g, g + 1); if (g && u > 0) { const a = [gx(g - 1), gy(g - 1, i >> 1)], b = [gx(g), gy(g, i)]; add(path(P, [a, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]], { k, width: 4, color: P.accent })); if (u < 1) add(neutron(P, { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, k, r: 10 })); } if (!g || u >= 1) nuc(gx(g), gy(g, i), g < 4 ? 20 : 12); } for (let g = 0; g < G; g++) if (!g || gen >= g + 1) say(e, gx(g), 925, String(2 ** g), 38, P.main); });
  faded(e, one, () => { for (let g = 0; g < G; g++) { const u = g ? seg(s, 3.9 + 0.35 * g, 4.25 + 0.35 * g) : 1; if (g && u > 0) { const a = [gx(g - 1), 580], b = [gx(g), 580]; add(path(P, [a, [a[0] + (b[0] - a[0]) * u, 580]], { k, width: 4, color: P.accent })); const d = g % 2 ? -1 : 1, c = [a[0] + 110, 580 + d * 150]; add(path(P, [a, [a[0] + 110 * u, 580 + d * 150 * u]], { k, width: 4, color: P.accent, dash: '10 8' })); if (u >= 1) add(caught(P, { x: c[0], y: c[1], k, r: 13 })); } if (u >= 1) { nuc(gx(g), 580, 20); say(e, gx(g), 925, '1', 38, P.main); } } });
  faded(e, one, () => say(e, 540, 815, T.others, 28, P.main)); say(e, 110, 875, T.generation, 30, P.ink, 'start');
  const on = seg(s, 6.6, 7.1); faded(e, on, () => { const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 400 * k, xlim: [0, 20], ylim: [0, 7], xlabel: T.genX, ylabel: T.count, k, ticks: { x: [0, 10, 20].map(v => [v, String(v)]), y: [0, 1, 2, 4, 6].map(v => [v, String(v)]) } }), end = 20 * eio(seg(s, 6.8, 8.2)); add(g.axes); for (const [q, c, d] of KS) { if (end > 0.2) add(curve(Array.from({ length: 41 }, (_, i) => (end * i) / 40).map(n => [n, chain(q, n)]), g.tf, P[c], 6, k, d ? 'stroke-dasharray="' + d.split(' ').map(v => v * k).join(' ') + '"' : '')); if (end > 19.9) { const p = g.tf([20, chain(q, 20)]); say(e, p[0] / k + 14, p[1] / k + (q === 1 ? 4 : 12), 'k = ' + fmt(q, 1), 32, P[c], 'start'); } } });
  faded(e, seg(s, 9.4, 10), () => { rich(e, 1460, 890, ['N = N₀ k', ['n']], 48, P.ink); say(e, 1460, 945, T.words, 28, P.ink); }); return { last: 2 ** (G - 1), up: chain(1.1, 20), down: chain(0.9, 20) };
}
