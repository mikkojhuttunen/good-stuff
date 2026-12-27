// Short circuit: the current is limited only by the wires, and the copper heats up in a fraction of a second.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { drawPart } from '../../../engine/circuit.mjs';
import { shortCurrent, wireTemp, timeTo } from '../../../engine/physics/safety.mjs';
import { stroke, disc, soft, choices, clock, DEVICE, DASH } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const LIMIT = 160, CUT = 0.01, HIT = timeTo(LIMIT, shortCurrent());
export function draw(e) {
  const { P, o, k, T, s, add, fmt } = e, sh = s >= 4.4, cut = s >= 16.6, I = sh ? (cut ? 0 : shortCurrent()) : 8.7, t = clock(s, [[8.7, 10.9, 0, HIT]]), col = sh && !cut ? P.main : P.ink, Y = [380, 620];
  add(drawPart(P, o, 'generator', { x: 190 * k, y: 500 * k, k: 1.25 * k, turn: 90, lead: 0 })); stroke(e, [[190, 464], [190, Y[0]], [272, Y[0]]], col, 7); add(drawPart(P, o, 'fuse', { x: 325 * k, y: Y[0] * k, k: k, look: 'picture', lead: 54, blown: cut })); stroke(e, [[380, Y[0]], [660, Y[0]]], col, 7); stroke(e, [[190, 536], [190, Y[1]], [660, Y[1]]], col, 7); const load = sh ? 'stroke-opacity=".35"' : ''; stroke(e, [[660, Y[0]], [700, Y[0]], [700, 420]], P.ink, 7, load); stroke(e, [[660, Y[1]], [700, Y[1]], [700, 560]], P.ink, 7, load); DEVICE.kettle(e, 700, 556, !sh); say(e, 130, 512, '230 V', 32, P.ink, 'end'); say(e, 325, Y[0] - 40, '16 A', 32, P.ink);
  if (sh) { stroke(e, [[560, Y[0]], [560, Y[1]]], cut ? P.ink : P.main, 9); if (!cut) for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.3; stroke(e, [[560 + 26 * Math.cos(a), 500 + 26 * Math.sin(a)], [560 + 50 * Math.cos(a), 500 + 50 * Math.sin(a)]], P.extra, 7); } say(e, 498, 512, T.shortWord, 30, P.main, 'end'); }
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.short, 250, 740); faded(e, seg(s, 5, 5.5), () => { say(e, 120, 740, 'I = 230 V / ' + fmt(0.5, 1) + ' Ω = ' + fmt(shortCurrent(), 0) + ' A', 38, P.main, 'start'); say(e, 120, 794, T.loop, 30, P.ink, 'start'); });
  faded(e, seg(s, 8, 8.5), () => { const g = plot(P, o, { x: 900 * k, y: 330 * k, w: 460 * k, h: 440 * k, xlim: [0, 0.34], ylim: [0, 190], xlabel: T.seconds, ylabel: T.temp, k, ticks: { x: [0, 0.1, 0.2, 0.3].map(v => [v, fmt(v, 1)]), y: [[20, '20'], [LIMIT, String(LIMIT)]] } }), A = shortCurrent(); add(g.axes, dotted([g.tf([0, LIMIT]), g.tf([0.34, LIMIT])], P.ink, k, 5)); say(e, 915, g.tf([0, LIMIT])[1] / k - 16, T.damage, 28, P.ink, 'start'); if (t > 0) { add(curve(Array.from({ length: 31 }, (_, i) => (t * i) / 30).map(q => [q, wireTemp(q, A)]), g.tf, P.main, 7, k), dot(g.tf([t, wireTemp(t, A)]), P.extra, k, 14)); } faded(e, seg(s, 16.6, 17.2), () => { add(curve([[0, 20], [CUT, wireTemp(CUT, A)], [0.34, wireTemp(CUT, A)]], g.tf, P.accent, 7, k, DASH(k))); say(e, 1130, g.tf([0, 38])[1] / k, T.withFuse, 30, P.accent); }); }); faded(e, seg(s, 13, 13.6), () => say(e, 120, 856, T.fire, 34, P.main, 'start')); return { I, t, hit: HIT, saved: wireTemp(CUT, shortCurrent()) };
}
