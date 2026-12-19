// Clip `blocks` (video 6): three identical blocks slide without friction down paths with the same drop. Same speed at the bottom,
// different times; energy bars. Physics: slideAlong (engine/physics/mechanics.mjs). Drawing: bodies (block), surfaces, trace, bars, vectors.
import { mix } from '../../../engine/atoms.mjs';
import { blockDefs, block } from '../../../engine/bodies.mjs';
import { surface } from '../../../engine/surfaces.mjs';
import { guide } from '../../../engine/vectors.mjs';
import { trace } from '../../../engine/trace.mjs';
import { stack, baseline, level } from '../../../engine/bars.mjs';
import { slideAlong } from '../../../engine/physics/mechanics.mjs';

export const G = 9.81, H_DROP = 0.8, W_RUN = 1.7, Q_FLAT = 0.2;
export const keys = [0.0, 0.45, 0.81, 0.95, 1.47];
export const spec = { dur: 12, t0: 0.8, slow: 0.3 };
// u = x / W runs from 0 to 1, the path height is H f(u).
export const PATHS = {
  straight: u => 1 - u,
  steep: u => (1 - u) ** 2,                                  // steep first, flat at the bottom
  flat: u => 1 - (1 - Q_FLAT) * u * u - Q_FLAT * u,          // gentle first, steep at the bottom (not exactly flat: a body at rest on a flat top never leaves)
};
const NAMES = ['straight', 'steep', 'flat'];
let memo = null;
const slides = () => memo || (memo = Object.fromEntries(NAMES.map(n => [n, slideAlong(Array.from({ length: 301 }, (_, i) => [(W_RUN * i) / 300, H_DROP * PATHS[n](i / 300)]), G)])));

export function draw(e) {
  const { o, P, k, T, t, s, add, W, fmt, dark } = e, sl = slides(), sc = 500, x0 = 160, yTop = 330, yFloor = yTop + H_DROP * sc, cols = [P.main, P.accent, P.extra];
  const unit = 340 / (G * H_DROP), yBar = 600, potFill = P.lens || mix(P.accent, '#FFFFFF', 0.35), potEdge = P.lensEdge || P.accent, kinFill = mix(P.ink, '#FFFFFF', 0.5);
  add(blockDefs(cols), surface(P, x0 * k, yFloor * k, 1900 * k, yFloor * k, { k }));
  NAMES.forEach(n => add(trace(o, P, Array.from({ length: 101 }, (_, i) => { const u = i / 100; return [(x0 + sc * W_RUN * u) * k, (yFloor - sc * H_DROP * PATHS[n](u)) * k]; }), { color: P.ink, width: 4, k, seed: 'path-' + n, t, op: 0.55 })));
  const xEnd = x0 + sc * W_RUN;
  add(guide(xEnd * k, (yFloor - 110) * k, xEnd * k, (yFloor + 20) * k, { color: P.ink, k, op: 0.5 }));
  const info = NAMES.map((n, i) => {
    const p = sl[n], v0 = p.at(p.duration).v, done = s >= p.duration, q = done ? { x: W_RUN + v0 * (s - p.duration), y: 0, v: v0, angle: 0, height: 0 } : p.at(Math.max(0, s));
    return { name: n, T: p.duration, v: q.v, x: q.x, height: q.height, angle: q.angle, done, pe: G * q.height, ke: 0.5 * q.v * q.v, col: cols[i] };
  });
  [...info].reverse().forEach(b => add(block((x0 + sc * b.x) * k, (yFloor - sc * b.height) * k, 46, b.col, { angle: b.angle, k })));   // the slowest first, so the leader stays on top where they overlap
  // energy bars: kinetic at the bottom, potential on top; the total never changes
  info.forEach((b, i) => {
    const x = 1100 + i * 180;
    add(stack(x * k, yBar * k, 90 * k, [{ v: b.ke, fill: kinFill, edge: P.ink }, { v: b.pe, fill: potFill, edge: potEdge, op: 0.95 }], unit, k));
    W(x + 45 - 6.5 * T.names[i].length, yBar + 40, T.names[i], 28, dark(b.col));
  });
  add(baseline(P, 1080 * k, 1590 * k, yBar * k, k), level(P, 1080 * k, 1640 * k, (yBar - G * H_DROP * unit) * k, k));
  W(1660, yBar - G * H_DROP * unit + 10, T.total + ' ' + fmt(G * H_DROP) + ' J', 28, P.ink);
  W(1660, 330, T.pot, 32, dark(potEdge)); W(1660, 375, T.kin, 32, P.ink);
  W(160, 790, T.clock(fmt(Math.max(0, s), 2)), 36, P.ink);
  info.forEach((b, i) => W(160, 840 + i * 46, T.speed(T.names[i], fmt(b.v, 2)) + (b.done ? T.arrived(fmt(b.T, 2)) : ''), 36, dark(b.col)));
  return { s, v: info.map(b => b.v), pe: info.map(b => b.pe), ke: info.map(b => b.ke), x: info.map(b => b.x), arrive: info.map(b => b.T), done: info.map(b => b.done), vEnd: Math.sqrt(2 * G * H_DROP) };
}
