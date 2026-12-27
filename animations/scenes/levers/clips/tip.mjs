// When does a load tip over? When the line down from its centre of mass passes the lower wheel.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { tipAngle, RAD } from '../../../engine/physics/statics.mjs';
import { rot, mass, line } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.6, 6.6, 9.4, 12.6]; const W = 2, H = [1, 2.2], LIM = H.map(h => tipAngle(W, h)), U = 105, BASE = [[300, 760], [700, 760]];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, deg = 15 * eio(seg(s, 1.4, 3)) + (LIM[1] - 15) * eio(seg(s, 4, 6)) + 4 * eio(seg(s, 7.2, 8.2)), a = -deg * RAD; BASE.forEach((B, i) => { const fall = i ? 0.4 * seg(s, 7.6, 9) ** 2 : 0, low = rot([B[0] + (W / 2) * U, B[1]], a, B), at = (x, y) => rot(rot([B[0] + x * U, B[1] - y * U], a, B), -fall, low), n = p => (p[0] * k).toFixed(1) + ' ' + (p[1] * k).toFixed(1), box = (x0, y0, x1, y1, f) => add('<path d="M' + [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)].map(n).join('L') + 'Z" fill="' + f + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '" stroke-linejoin="round"/>');
    add(line(k, [rot([B[0] - 190, B[1]], a, B), rot([B[0] + 190, B[1]], a, B)], P.ink, 9)); for (const v of [-1, 1]) { const c = at((v * W) / 2, 0.24); add('<circle cx="' + c[0] * k + '" cy="' + c[1] * k + '" r="' + 25 * k + '" fill="' + mix(P.ink, P.ground, 0.75) + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); } const h = H[i]; box(-1, 0.5, 1, 0.66, mix(P.ink, P.ground, 0.4)); box(-0.86, 0.66, 0.86, 2 * h - 0.66 + 0.02, mix(i ? P.main : P.accent, P.ground, 0.45)); const c = at(0, h); mass(e, ...c, 19); add(dotted([[c[0] * k, c[1] * k], [c[0] * k, 880 * k]], i ? P.main : P.accent, k, 6)); add(dot([low[0] * k, low[1] * k], P.ink, k, 11)); say(e, B[0], 945, T.loads[i], 34, i ? P.main : P.accent); });
  say(e, 480, 300, T.slope + ' ' + fmt(deg, 0) + '°', 38, P.ink); const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 3.2], ylim: [0, 70], xlabel: T.height, ylabel: T.limit, k, ticks: { x: [0, 1, 2, 3].map(v => [v, String(v)]), y: [0, 30, 60].map(v => [v, v + '°']) } }), run = Array.from({ length: 81 }, (_, i) => 0.4 + 0.035 * i).filter(h => h <= 3.15).map(h => [h, tipAngle(W, h)]); add(g.axes); add(curve([[0, deg], [3.2, deg]], g.tf, P.ink, 4, k, 'stroke-dasharray="' + 12 * k + ' ' + 9 * k + '"')); faded(e, seg(s, 9.6, 10.2), () => add(curve(run, g.tf, dark(P.extra), 6, k))); faded(e, seg(s, 6, 6.5), () => { add(dot(g.tf([H[1], LIM[1]]), P.main, k, 15)); say(e, g.tf([H[1], 0])[0] / k + 16, g.tf([0, LIM[1]])[1] / k + 48, fmt(LIM[1], 0) + '°', 34, P.main, 'start'); }); faded(e, seg(s, 8.6, 9.1), () => { add(dot(g.tf([H[0], LIM[0]]), P.accent, k, 15)); say(e, g.tf([H[0], 0])[0] / k + 22, g.tf([0, LIM[0]])[1] / k - 8, fmt(LIM[0], 0) + '°', 34, P.accent, 'start'); }); faded(e, seg(s, 10.4, 10.9), () => say(e, 1480, 915, 'tan α = ' + T.half, 38, dark(P.extra))); return { deg, LIM };
}
