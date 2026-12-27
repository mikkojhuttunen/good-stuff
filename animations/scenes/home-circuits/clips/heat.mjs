// The cord itself gets warm: twice the current, four times the heat.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { cordHeat, cordR } from '../../../engine/physics/safety.mjs';
import { stroke, choices, clock, soft } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
export function draw(e) {
  const { P, o, k, T, s, add, fmt } = e, I = clock(s, [[4.4, 5.8, 0, 8], [8.6, 10, 8, 16], [13, 14.2, 16, 19.6]]), W = cordHeat(I), hot = Math.min(1, W / 230), wire = mix(P.main, mix(P.ink, P.ground, 0.55), hot), loop = Array.from({ length: 181 }, (_, i) => { const a = (i / 180) * 4 * 2 * Math.PI, r = 118 + 9 * (a / 6.28); return [390 + r * 1.25 * Math.cos(a), 460 + r * 0.82 * Math.sin(a)]; }); if (hot > 0.05) stroke(e, loop, P.main, 34, 'stroke-opacity="' + (0.28 * hot).toFixed(2) + '"'); stroke(e, [[120, 590], [200, 590], [236, 500]], P.ink, 13); stroke(e, loop, P.ink, 15); stroke(e, loop, wire, 9); stroke(e, [loop[180], [720, 560], [760, 600]], P.ink, 13); if (hot > 0.15) for (const x of [300, 390, 480]) stroke(e, [[x, 320], [x - 12, 300], [x + 10, 280], [x, 262]], P.main, 5, 'stroke-opacity="' + Math.min(0.8, hot).toFixed(2) + '"');
  say(e, 410, 650, T.cord, 34, P.ink); choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.heat, 250, 740); faded(e, seg(s, 3.9, 4.4), () => { say(e, 120, 740, T.resist + ' ' + fmt(cordR(), 2) + ' Ω', 34, P.ink, 'start'); say(e, 120, 800, 'P = R I²', 44, P.main, 'start'); say(e, 120, 862, fmt(I, 1) + ' A: ' + fmt(W, 0) + ' W', 44, P.ink, 'start'); const g = plot(P, o, { x: 880 * k, y: 330 * k, w: 480 * k, h: 440 * k, xlim: [0, 21], ylim: [0, 250], xlabel: T.current, ylabel: T.heat, k, ticks: { x: [0, 8, 16].map(v => [v, String(v)]), y: [0, 37, 149, 225].map(v => [v, String(v)]) } }), run = Array.from({ length: 61 }, (_, i) => (I * i) / 60).map(i => [i, cordHeat(i)]); add(g.axes, curve(run, g.tf, P.main, 7, k)); for (const v of [8, 16]) if (I >= v - 1e-9) add(dot(g.tf([v, cordHeat(v)]), P.accent, k, 12)); add(dot(g.tf([I, W]), P.extra, k, 15)); }); faded(e, seg(s, 16.6, 17.2), () => say(e, 120, 922, T.unroll, 34, P.accent, 'start')); return { I, W, R: cordR() };
}
