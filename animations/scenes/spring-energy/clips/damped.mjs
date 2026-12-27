// Beyond the core: drag. The motion is solved in small steps, and the energy ends up as heat.
import { say, faded, pair, trace } from '../../../engine/pair.mjs';
import { curve } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { stack, baseline, level } from '../../../engine/bars.mjs';
import { cart } from '../../../engine/oscillators.mjs';
import { envelope, halving } from '../../../engine/physics/oscillation.mjs';
import { seg } from '../../../engine/core.mjs';
import { DRAG, run } from '../setup.mjs';

export const spec = { dur: 11, t0: 1.2, slow: 1 };
export const keys = [-0.2, 1.2, halving(DRAG), 5.6, 8.4]; const X0 = 520, PX = 950;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, Math.min(s, 8.5)), m = run(t), h = halving(DRAG); add(cart(P, { wall: 150, x: X0 + m.x * PX, track: 440, k }));
  faded(e, seg(s, 0.5, 0.9), () => { say(e, 150, 560, T.stepwise, 30, P.ink, 'start'); ['a = (−k x − b v)/m', 'v → v + a Δt', 'x → x + v Δt'].forEach((q, i) => say(e, 150, 625 + i * 62, q, 40, P.main, 'start')); say(e, 150, 830, 'Δt = ' + fmt(0.001, 3) + ' s', 30, P.ink, 'start'); });
  const base = 870, U = 3000; add(stack(730 * k, base * k, 130 * k, [{ v: m.E, fill: P.accent, edge: P.ink }, { v: m.heat, fill: P.main, edge: P.ink }], U, k), baseline(P, 690 * k, 900 * k, base * k, k), level(P, 690 * k, 900 * k, (base - 0.1 * U) * k, k)); say(e, 795, 915, T.inMotion + ' ' + fmt(m.E, 3) + ' J', 30, P.accent); say(e, 795, 540, T.heat + ' ' + fmt(m.heat, 3) + ' J', 30, P.main);
  const g = pair(e, { end: 9, xticks: [0, 2, 4, 6, 8], xlabel: T.time, x: 1130, w: 620, top: { lim: [-0.12, 0.12], ticks: [[-0.1, '−10'], [0, '0'], [0.1, '10']], label: T.placeCm }, low: { lim: [0, 0.115], ticks: [[0, '0'], [0.05, fmt(0.05, 2)], [0.1, fmt(0.1, 2)]], label: T.energyJ } });
  trace(e, g.f.tf, q => run(q).x, t, P.accent, { step: 0.02 }); trace(e, g.v.tf, q => run(q).E, t, P.accent, { step: 0.02, width: 6 });
  faded(e, seg(s, 2.6, 3.2), () => { for (const z of [1, -1]) add(curve(Array.from({ length: 46 }, (_, i) => [i * 0.2, z * envelope(DRAG, i * 0.2)]), g.f.tf, P.main, 4, k, 'stroke-dasharray="' + 3 * k + ' ' + 11 * k + '"')); add(dotted([g.f.tf([h, -0.12]), g.f.tf([h, 0.12])], P.ink, k, 3)); say(e, g.f.tf([h, 0])[0] / k + 14, 300, T.half + ' ' + fmt(h, 1) + ' s', 30, P.main, 'start'); });
  faded(e, seg(s, 5, 5.4), () => { add(dotted([g.v.tf([h / 2, 0]), g.v.tf([h / 2, 0.05]), g.v.tf([0, 0.05])], P.ink, k, 3)); say(e, g.v.tf([h / 2, 0])[0] / k + 60, 690, T.halfE + ' ' + fmt(h / 2, 1) + ' s', 30, P.accent, 'start'); }); return { x: m.x, E: m.E, heat: m.heat, h, env: envelope(DRAG, t) };
}
