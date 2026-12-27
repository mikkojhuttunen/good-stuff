// Friction at rest grows with the pull. When the block slides, friction is smaller.
import { plot, curve } from '../../../engine/plot.mjs';
import { block, blockDefs } from '../../../engine/bodies.mjs';
import { glowDot, seg } from '../../../engine/core.mjs';
import { frictionAt, stillLimit, slideForce, BLOCK } from '../../../engine/physics/forces.mjs';
import { say, faded, arrow, lane, choices, clock } from '../draw.mjs';
export const spec = { dur: 24, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 16.4, 20.6]; const Y = 540, TOP = stillLimit(), PULL = 6;
export function draw(e) {
  const { o, P, st, k, T, s, add, fmt, dark } = e, pull = clock(s, [[4.4, 6, 0, 3], [8.6, 10.4, 3, TOP], [12.8, 13, TOP, PULL]]), slip = pull > TOP + 1e-9, f = frictionAt(pull), a = (PULL - slideForce()) / BLOCK.m, t = Math.max(0, Math.min(2.2, s - 13)), x = 500 + (slip ? (a * t * t) / 2 : 0) * 150; add(blockDefs([P.accent])); lane(e, Y, { rough: true }); add(block(x * k, (Y - 10) * k, 130, P.accent, { k })); say(e, x, Y - 62, '2 kg', 34, P.ink);
  if (pull > 0.2) { arrow(e, x + 68, Y - 76, x + 68 + pull * 36, Y - 76, dark(P.extra), 12); say(e, x + 84, Y - 108, T.pull + ' ' + fmt(pull, 1) + ' N', 34, dark(P.extra), 'start'); arrow(e, x - 68, Y - 34, x - 68 - f * 36, Y - 34, P.main, 12); say(e, x - 84, Y - 66, T.friction + ' ' + fmt(f, 1) + ' N', 34, P.main, 'end'); } faded(e, seg(s, 5, 5.5), () => say(e, 120, 280, slip ? T.moves : T.still, 40, slip ? P.accent : P.ink, 'start'));
  choices(e, seg(s, 0.6, 1.1) * (1 - seg(s, 3.8, 4.2)), T.answers.friction, 620, 720); faded(e, seg(s, 4.2, 4.7), () => { const g = plot(P, o, { x: 640 * k, y: 680 * k, w: 640 * k, h: 200 * k, xlim: [0, 9], ylim: [0, 7], xlabel: T.pullAxis, ylabel: T.frictionAxis, k, ticks: { x: [0, 3, 6, 9].map(v => [v, String(v)]), y: [[0, '0'], [TOP, fmt(TOP, 1)], [slideForce(), fmt(slideForce(), 1)]] } }); add(g.axes); add(curve([[0, 0], [Math.min(pull, TOP), Math.min(pull, TOP)]], g.tf, P.main, 6, k)); const u = seg(s, 13.4, 15.4); if (slip) add(curve([[TOP, slideForce()], [TOP + (9 - TOP) * u, slideForce()]], g.tf, P.main, 6, k)); add(glowDot(st, P, ...g.tf([pull, f]), 12 * k, P.extra)); }); faded(e, seg(s, 18.4, 19), () => { say(e, 120, 770, T.start, 34, P.main, 'start'); say(e, 120, 822, T.keep, 34, P.main, 'start'); }); return { pull, f, slip, TOP, slide: slideForce() };
}
