// How much of heat can become work at most? One minus the ratio of the temperatures.
import { band, motor, tank } from '../../../engine/boiler.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { carnot, plant, PLANT, K } from '../../../engine/physics/engines.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.6, 8.6, 12.2]; const WARM = 90, L = [carnot(PLANT.steam, PLANT.sea), carnot(WARM, PLANT.sea)], REAL = plant(PLANT.sea).ofSteam;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, u = eio(seg(s, 6.4, 8)) - eio(seg(s, 9.6, 10.6)), hot = PLANT.steam + (WARM - PLANT.steam) * u, n = carnot(hot, PLANT.sea), flow = seg(s, 1, 1.8), W = 170, x = 400; tank(e, { x, y: 320, w: 380, h: 100, color: mix(P.main, P.ground, 0.65 - 0.3 * u) }); tank(e, { x, y: 820, w: 380, h: 100, color: mix(P.accent, P.ground, 0.4) }); say(e, x, 334, (u > 0.5 ? T.water : T.hot) + ' ' + Math.round(hot) + ' °C', 40, P.ink); say(e, x, 834, T.cold + ' ' + PLANT.sea + ' °C', 40, P.ink);
  if (flow > 0) { band(e, [x, 374], [x, 374 + 108 * flow], W, P.main); const f = seg(s, 1.8, 2.6); if (f > 0) { band(e, [x, 640], [x, 640 + 126 * f], W * (1 - n), P.accent); band(e, [x + 84, 565], [x + 84 + 300 * f, 565], W * n, P.extra); } } motor(e, { x, y: 565, r: 82, angle: s * 2 * flow }); if (s < 1) say(e, 760, 590, '?', 90, P.main); faded(e, seg(s, 2.2, 2.6), () => { say(e, 300, 440, T.heat, 28, P.main, 'end'); say(e, 790, 480, T.work, 36, dark(P.extra)); say(e, 300, 715, T.rest, 28, P.accent, 'end'); }); faded(e, seg(s, 4.4, 4.8), () => say(e, 830, 700, T.atMost + ' ' + fmt(100 * n, 0) + ' %', 42, dark(P.extra)));
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 700], ylim: [0, 80], xlabel: T.hotAxis, ylabel: T.limitAxis, k, ticks: { x: [0, 200, 400, 600].map(v => [v, String(v)]), y: [0, 20, 40, 60, 80].map(v => [v, String(v)]) } }), q = seg(s, 3.8, 4.8); add(g.axes); if (q > 0) add(curve(Array.from({ length: 81 }, (_, i) => PLANT.sea + ((700 - PLANT.sea) * q * i) / 80).map(t => [t, 100 * carnot(t, PLANT.sea)]), g.tf, P.main, 6, k)); faded(e, seg(s, 4.8, 5.1), () => add(dot(g.tf([hot, 100 * n]), P.main, k, 16))); faded(e, seg(s, 11, 11.4), () => { add(dot(g.tf([PLANT.steam, 100 * REAL]), P.accent, k, 16)); const [a, b] = g.tf([PLANT.steam, 100 * REAL]); say(e, a / k, b / k + 52, T.real + ' ' + fmt(100 * REAL, 0) + ' %', 34, P.accent); }); faded(e, seg(s, 3.6, 4), () => say(e, 1470, 915, T.formula, 38, P.main)); return { L, REAL, T1: K(PLANT.steam) };
}
