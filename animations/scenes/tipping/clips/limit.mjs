// The runaway: moist air can send out only so much. A planet that takes in more finds no balance.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded, DASH } from '../../../engine/pair.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { moistOut, LIMIT } from '../../../engine/physics/tipping.mjs';
import { radiated, absorbed } from '../../../engine/physics/climate.mjs';
import { C, K, YOUNG } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.8, 3.6, 5.6, 8.6];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, Q = absorbed(), g = plot(P, o, { x: 230 * k, y: 330 * k, w: 1100 * k, h: 440 * k, xlim: [-20, 120], ylim: [150, 420], xlabel: T.ground, ylabel: T.flux, k, ticks: { x: [0, 20, 40, 60, 80, 100, 120].map(v => [v, String(v)]), y: [200, 300, 400].map(v => [v, String(v)]) } }), row = (f, a, b) => Array.from({ length: 101 }, (_, i) => a + ((b - a) * i) / 100).map(c => [c, f(K(c))]).filter(p => p[1] <= 420 && p[1] >= 150); add(g.axes);
  add(curve(row(radiated, -20, 60), g.tf, P.ink, 4, k, 'stroke-opacity=".45" ' + DASH(k))); say(e, 560, 330, T.dry, 30, P.ink, 'start'); const n = eio(seg(s, 0.6, 1.7)); if (n > 0) add(curve(row(moistOut, -20, -20 + 140 * n), g.tf, P.main, 6, k)); if (n >= 1) say(e, 1360, g.tf([0, LIMIT])[1] / k + 10, T.most + ' ' + fmt(LIMIT, 0), 34, P.main, 'start');
  faded(e, seg(s, 2.4, 3), () => { add(dotted([g.tf([-20, Q]), g.tf([120, Q])], P.accent, k, 5), dot(g.tf([15, Q]), P.accent, k, 15)); say(e, 1360, g.tf([0, Q])[1] / k + 14, T.earthIn + ' ' + fmt(Q, 0), 34, P.accent, 'start'); });
  const y = g.tf([0, YOUNG])[1] / k; let t = null; faded(e, seg(s, 4.4, 5), () => { add(dotted([g.tf([-20, YOUNG]), g.tf([120, YOUNG])], P.extra, k, 5)); say(e, 1360, y + 6, T.venusIn + ' ' + fmt(YOUNG, 0), 34, dark(P.extra), 'start'); }); if (s > 5) { t = clamp(20 + 100 * seg(s, 5.2, 8.2), 20, 120); add(dot(g.tf([t, moistOut(K(t))]), P.extra, k, 15)); if (t > 24 && t < 118) add(dotted([g.tf([t, moistOut(K(t))]), g.tf([t, YOUNG])], dark(P.extra), k, 5)); if (s > 7) say(e, g.tf([92, 0])[0] / k, y - 30, T.none, 36, dark(P.extra)); } return { Q, limit: LIMIT, young: YOUNG, t, at15: moistOut(K(15)) };
}
