// Clip `liquid`: two identical cans roll down one slope, one with a thin liquid, one with a thick one. The thick liquid is dragged round
// with the wall, so the weight sits off-centre and the can surges. Physics: rollingCan (engine/physics/rolling.mjs), a reduced model.
// Drawing: bodies (can, slopeFrame), surfaces (hatched slope, post), trace, plot, bars.
import { mix } from '../../../engine/atoms.mjs';
import { can, slopeFrame } from '../../../engine/bodies.mjs';
import { surface, post } from '../../../engine/surfaces.mjs';
import { trace } from '../../../engine/trace.mjs';
import { plot } from '../../../engine/plot.mjs';
import { stack, baseline } from '../../../engine/bars.mjs';
import { glowDot } from '../../../engine/core.mjs';
import { rollingCan } from '../../../engine/physics/rolling.mjs';

export const keys = [0.0, 0.6, 1.1, 1.33];
export const spec = { dur: 10, t0: 1.0, slow: 0.25 };
// slope angle, can radius, distance rolled along the slope, drag of the thin and the thick liquid, wall and liquid masses
export const THETA = (20 * Math.PI) / 180, R_CAN = 0.12, L_RAMP = 1.6, C_THIN = 0.002, C_THICK = 3, M_SHELL = 0.5, M_LIQUID = 1.5;
const memo = new Map();
const canSim = c => { if (!memo.has(c)) { const sim = rollingCan({ theta: THETA, R: R_CAN, M: M_SHELL, m: M_LIQUID, c, tEnd: 2.6 }); let t = 0; while (sim.state(t).x < L_RAMP && t < 2.5) t += 0.001; memo.set(c, { sim, arrive: t }); } return memo.get(c); };

export function draw(e) {
  const { o, P, st, k, T, t, s, add, W, fmt, clamp, dark } = e, sc = 450, fr = slopeFrame(THETA), { ex, ey } = fr, x0 = 160, ys = [330, 660];
  const fills = [[P.lens || mix(P.accent, '#FFFFFF', 0.35), P.lensEdge || P.accent], [mix(P.extra, '#FFFFFF', 0.5), dark(P.extra)]];
  const cs = [C_THIN, C_THICK].map(canSim);
  const infos = cs.map((c, i) => {
    const u = clamp(s, 0, c.arrive), q = c.sim.state(u), en = c.sim.energies(u);
    return { c, u, q, en, px: x0 + sc * q.x * ex[0] + sc * R_CAN * ey[0], py: ys[i] + sc * q.x * ex[1] + sc * R_CAN * ey[1], done: s >= c.arrive };
  });
  infos.forEach((b, i) => {
    const y0 = ys[i], Lr = L_RAMP + 0.35, [fill, edge] = fills[i], r = sc * R_CAN;
    add(surface(P, x0 * k, y0 * k, (x0 + sc * Lr * ex[0]) * k, (y0 + sc * Lr * ex[1]) * k, { k, width: 5 }));
    add(post(P, (x0 + sc * (L_RAMP + R_CAN) * ex[0]) * k, (y0 + sc * (L_RAMP + R_CAN) * ex[1]) * k, ey[0], ey[1], sc * 0.09 * k, k));   // the post that stops the can, touching it at the finish
    add(can(P, b.px * k, b.py * k, r * k, { frame: fr, pool: b.q.psi, mark: b.q.phi, fill, edge, k }));
    W(160, y0 + 197, i ? T.thick : T.thin, 36, dark(edge));
  });
  const pl = plot(P, o, { x: 1100 * k, y: 290 * k, w: 600 * k, h: 210 * k, xlim: [0, 1.4], ylim: [0, 6], xlabel: T.tAxis, ylabel: T.vAxis, k, ticks: { x: [[0, '0'], [0.5, fmt(0.5)], [1, '1']], y: [[0, '0'], [3, '3'], [6, '6']] } });
  add(pl.axes);
  infos.forEach((b, i) => {
    const n = Math.max(2, Math.round(b.u / 0.01));
    if (s > 0) add(trace(o, P, Array.from({ length: n + 1 }, (_, j) => pl.tf([(b.u * j) / n, b.c.sim.state((b.u * j) / n).v])), { color: fills[i][1], width: 5, k, seed: 'v' + i, t }),
      glowDot(st, P, ...pl.tf([b.u, b.q.v]), 10 * k, fills[i][1]));
    if (b.done) W(1100, 630 + i * 40, (i ? T.thickShort : T.thinShort) + T.arrivesAfter(fmt(b.c.arrive, 2)), 34, dark(fills[i][1]));
  });
  W(1450, 260, T.clock(fmt(clamp(s, 0, 9), 2)), 34, P.ink);
  // energy given up by gravity and where it went: can wall, liquid, heat
  const unit = 200 / 12, yb = 940;
  W(1100, 745, T.where, 34, P.ink);
  infos.forEach((b, i) => {
    const x = 1100 + i * 190;
    add(stack(x * k, yb * k, 110 * k, [{ v: b.en.shell, fill: P.accent, op: 0.85 }, { v: b.en.liquid, fill: P.main, op: 0.85 }, { v: b.en.heat, fill: P.ink, op: 0.55 }], unit, k));
    W(x + 55 - 8 * (i ? T.thickShort : T.thinShort).length, yb + 42, i ? T.thickShort : T.thinShort, 32, dark(fills[i][1]));
  });
  add(baseline(P, 1080 * k, 1460 * k, yb * k, k));
  W(1500, 790, T.wall, 30, P.accent); W(1500, 835, T.liq, 30, P.main); W(1500, 880, T.heat, 30, P.ink);
  return { s, v: infos.map(b => b.q.v), x: infos.map(b => b.q.x), arrive: cs.map(c => c.arrive), energies: infos.map(b => b.en), psi: infos.map(b => b.q.psi), phi: infos.map(b => b.q.phi) };
}
