// Beyond the core course: the way of the light from the farthest galaxy known. At first the light moves away from us.
import { spiral } from '../../../engine/cosmos.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { AGE, FAR, ALPHA, age, comoving, scale, lightDistance } from '../../../engine/physics/cosmos.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6.4, 9.6, 12.6]; const A = 1 / (1 + FAR.z), START = age(A), D = comoving(FAR.z), NEAR = D * A, N = 160, TIMES = Array.from({ length: N + 1 }, (_, i) => START + ((AGE - START) * (i / N) ** 1.6)), LIGHT = TIMES.map(t => [t, i0(lightDistance(t))]), GALAXY = TIMES.map(t => [t, D * scale(t)]), TOP = LIGHT.reduce((a, b) => (b[1] > a[1] ? b : a)); function i0(v) { return Math.max(0, v); }

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, m = START + (AGE - START) * seg(s, 2.4, 9) ** 1.4, g = plot(P, o, { x: 1040 * k, y: 330 * k, w: 720 * k, h: 460 * k, xlim: [0, 14.5], ylim: [0, 36], xlabel: T.farTime, ylabel: T.farDist, k, ticks: { x: [0, 2, 4, 6, 8, 10, 12, 14].map(v => [v, String(v)]), y: [0, 10, 20, 30].map(v => [v, String(v)]) } }); add(g.axes); if (s > 2.4) { add(curve(GALAXY.filter(p => p[0] <= m + 1e-9), g.tf, P.main, 5, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"'), curve(LIGHT.filter(p => p[0] <= m + 1e-9), g.tf, dark(P.extra), 6, k)); add(dot(g.tf([m, i0(lightDistance(m))]), dark(P.extra), k, 13)); } const [gx, gy] = g.tf([m, D * scale(m)]); spiral(e, gx / k, gy / k, 24, 1, P.main); faded(e, seg(s, 7, 7.4), () => { const q = g.tf(TOP); add(dotted([q, g.tf([TOP[0], 0])], P.ink, k, 3)); say(e, 1460, 685, T.turns, 30, dark(P.extra)); }); faded(e, seg(s, 9, 9.4), () => { say(e, 1560, 405, T.galaxy, 30, P.main, 'end'); say(e, 1745, 750, T.we, 30, P.ink, 'end'); });
  spiral(e, 230, 400, 64, 1, P.main); say(e, 330, 385, FAR.name + ' (2026)', 44, P.main, 'start'); say(e, 330, 440, 'z = ' + fmt(FAR.z, 2), 38, P.ink, 'start'); const row = (y, t, a, b, c) => faded(e, seg(s, t, t + 0.4), () => { say(e, 150, y, a, 32, P.ink, 'start'); say(e, 150, y + 54, b, 42, c, 'start'); }); row(540, 1.8, T.wave, Math.round(ALPHA) + ' nm → ' + Math.round((ALPHA * (1 + FAR.z)) / 10) * 10 + ' nm', dark(P.extra)); row(660, 9.2, T.when, Math.round((AGE - START) * 10) / 10 === 13.5 ? fmt(AGE - START, 1) + ' ' + T.gy : '', P.ink); row(780, 9.8, T.today, fmt(D, 0) + ' ' + T.gly, P.main); return { START, D, NEAR, TOP, travel: AGE - START, nm: ALPHA * (1 + FAR.z) };
}
