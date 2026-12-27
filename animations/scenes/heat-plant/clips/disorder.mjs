// Work turns into heat by itself, heat does not turn back: common motion is lost in collisions.
import { plot, curve } from '../../../engine/plot.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg } from '../../../engine/core.mjs';
import { scatter } from '../../../engine/physics/engines.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.4, 3.4, 5.6, 9, 12.4]; const G = scatter(), U = 70, X0 = 110, Y0 = 290, at = s => Math.max(0, Math.min(G.frames.length - 1, Math.round((s - 0.5) / G.step))), late = (() => { const a = G.common.slice(at(6)); return a.reduce((p, q) => p + q, 0) / a.length; })();

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, i = at(s), F = G.frames[i], H = G.frames[Math.min(i + 12, G.frames.length - 1)]; add('<rect x="' + X0 * k + '" y="' + Y0 * k + '" width="' + G.w * U * k + '" height="' + G.h * U * k + '" fill="' + mix(P.ink, P.ground, 0.05) + '" stroke="' + P.ink + '" stroke-width="' + 6 * k + '"/>'); let a = '', b = ''; F.forEach((p, j) => { const x = X0 + p[0] * U, y = Y0 + p[1] * U, d = [H[j][0] - p[0], H[j][1] - p[1]], L = Math.hypot(...d) || 1, c = d[0] / L; a += '<circle cx="' + (x * k).toFixed(1) + '" cy="' + (y * k).toFixed(1) + '" r="' + (G.r * U * k).toFixed(1) + '" fill="' + (c > 0.9 ? P.extra : mix(P.accent, P.ground, 0.45)) + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'; b += 'M' + (x * k).toFixed(1) + ' ' + (y * k).toFixed(1) + 'l' + ((d[0] / L) * 18 * k).toFixed(1) + ' ' + ((d[1] / L) * 18 * k).toFixed(1); }); add(a + '<path d="' + b + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '" stroke-linecap="round"/>');
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 13], ylim: [0, 105], xlabel: T.time, ylabel: T.common, k, ticks: { x: [], y: [0, 50, 100].map(v => [v, String(v)]) } }), pts = Array.from({ length: Math.floor(i / 6) + 1 }, (_, j) => [j * 6 * G.step, 100 * G.common[j * 6]]); add(g.axes); if (pts.length > 1) add(curve(pts, g.tf, P.main, 5, k)); faded(e, seg(s, 5, 5.4), () => { const [x, y] = g.tf([3.6, 100 * Math.max(...G.common.slice(Math.round(2.7 / G.step), Math.round(5 / G.step)))]); say(e, x / k + 10, y / k - 20, T.bounce, 30, P.ink, 'start'); }); faded(e, seg(s, 7.6, 8), () => say(e, 1810, 690, T.never, 34, P.main, 'end')); faded(e, seg(s, 10, 10.4), () => { say(e, 1470, 900, T.oneWay, 36, P.ink); say(e, 1470, 950, T.otherWay, 36, P.main); }); return { late, n: G.n, energy: G.energy, now: G.common[i] };
}
