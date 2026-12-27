// Beyond the core course: time, distance and shield. The inverse square is the same as for sound.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { source } from '../../../engine/shields.mjs';
import { half, CAESIUM } from '../../../engine/physics/shields.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8, 11.8]; const X0 = 170, M = 250, Y = 520, WALL = 2 * half('lead', CAESIUM);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, on = [seg(s, 1, 1.6), seg(s, 3.4, 4), seg(s, 6, 6.6)], side = 46; const L = (x1, y1, x2, y2) => 'M' + (x1 * k).toFixed(1) + ' ' + (y1 * k).toFixed(1) + 'L' + (x2 * k).toFixed(1) + ' ' + (y2 * k).toFixed(1); let rays = ''; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rays += L(X0, Y, X0 + M * 3 + a * 3 * side * 0.45, Y + b * 3 * side); add('<path d="' + rays + '" stroke="' + dark(P.extra) + '" stroke-width="' + 3 * k + '" stroke-dasharray="' + 14 * k + ' ' + 8 * k + '" fill="none"/>');
  [1, 2, 3].forEach((n, i) => faded(e, on[i], () => { const q = (u, v) => ((X0 + M * n + (u * 2 - 1) * n * side * 0.45) * k).toFixed(1) + ' ' + ((Y + (v * 2 - 1) * n * side) * k).toFixed(1); let d = ''; for (let j = 0; j <= n; j++) d += 'M' + q(j / n, 0) + 'L' + q(j / n, 1) + 'M' + q(0, j / n) + 'L' + q(1, j / n); add('<path d="M' + q(0, 0) + 'L' + q(1, 0) + 'L' + q(1, 1) + 'L' + q(0, 1) + 'Z" fill="' + P.accent + '" fill-opacity="' + 0.6 / (n * n) + '"/><path d="' + d + '" stroke="' + P.accent + '" stroke-width="' + 4 * k + '" fill="none"/>'); say(e, X0 + M * n, 720, n + ' m', 38, P.ink); say(e, X0 + M * n, 785, n === 1 ? '1' : '1/' + n * n, 46, P.main); })); source(e, { x: X0, y: Y }); if (s < 1) say(e, 560, 540, '?', 90, P.main);
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 5], ylim: [0, 1.1], xlabel: T.metres, ylabel: T.dose, k, ticks: { x: [0, 1, 2, 3, 4, 5].map(v => [v, String(v)]), y: [[0, '0'], [0.25, '1/4'], [1, '1']] } }); add(g.axes); [1, 2, 3].forEach((n, i) => { if (on[i] >= 1) add(dot(g.tf([n, 1 / (n * n)]), P.main, k, 15)); }); const u = seg(s, 6.6, 7.4); if (u > 0) add(curve(Array.from({ length: 81 }, (_, i) => 0.955 + (4.045 * u * i) / 80).map(q => [q, 1 / (q * q)]), g.tf, P.main, 5, k)); faded(e, seg(s, 9, 9.4), () => { say(e, 545, 855, T.three, 36, P.ink); say(e, 545, 915, T.equal + ' ' + fmt(WALL, 1) + ' cm ' + T.ofLead, 36, P.accent); say(e, 1470, 915, T.sound, 34, P.main); }); return { WALL };
}
