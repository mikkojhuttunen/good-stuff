// One ball, four rows: many paths lead to the middle, one to each edge.
import { say, faded } from '../../../engine/pair.mjs';
import { plot } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { pegs, ball, bins, bars, place } from '../../../engine/ballboard.mjs';
import { ways } from '../../../engine/physics/chance.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0.4, 3.6, 6.4, 9, 11.8]; const G = { x: 560, y: 330, n: 4, dx: 150, dy: 105 }, PATH = [1, 0, 1, 0], W = [0, 1, 2, 3, 4].map(k => ways(4, k));

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, Math.min(5, (s - 0.6) * 1.9)), tri = seg(s, 4.4, 5.6); pegs(e, { ...G, r: 11 }); bins(e, { x: G.x, y: 860, n: 4, dx: G.dx, h: 85 });
  if (t > 0.05) { const pts = Array.from({ length: 61 }, (_, i) => place(G, PATH, (t * i) / 60)); add('<path d="M' + pts.map(p => (p[0] * k).toFixed(1) + ' ' + (p[1] * k).toFixed(1)).join('L') + '" fill="none" stroke="' + P.main + '" stroke-width="' + 5 * k + '" stroke-dasharray="' + 4 * k + ' ' + 12 * k + '" stroke-linecap="round" stroke-opacity="' + (1 - 0.7 * tri) + '"/>'); } ball(e, place(G, PATH, t), 22, P.main); if (s < 1) say(e, 680, 310, '?', 60, P.main); if (s > 1.2 && tri < 1) faded(e, 1 - tri, () => { say(e, 470, 310, '1/2', 36, P.accent, 'end'); say(e, 650, 310, '1/2', 36, P.accent, 'start'); });
  faded(e, tri, () => { for (let j = 1; j < 4; j++) for (let i = 0; i <= j; i++) say(e, G.x + (i - j / 2) * G.dx, G.y + j * G.dy - 24, String(ways(j, i)), 40, P.accent); W.forEach((w, i) => say(e, G.x + (i - 2) * G.dx, 925, String(w), 46, P.accent)); });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [-0.6, 4.6], ylim: [0, 45], xlabel: T.right, ylabel: T.chance, k, ticks: { x: W.map((_, i) => [i, String(i)]), y: [0, 20, 40].map(v => [v, String(v)]) } }), u = seg(s, 7, 8); if (u > 0) bars(e, g.tf, W.map((w, i) => [i, (100 * w * u) / 16])); add(g.axes); if (u >= 1) W.forEach((w, i) => { const [x, y] = g.tf([i, (100 * w) / 16]); say(e, x / k, y / k - 14, w + '/16', 32, P.ink); }); faded(e, seg(s, 9.8, 10.2), () => say(e, 1470, 915, '2 × 2 × 2 × 2 = 16', 44, P.main)); return { W, share: W.map(w => w / 16), end: PATH.reduce((a, b) => a + b) };
}
