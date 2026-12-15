// Clips `angle` and `maxrange` (video 4): the same launch speed at several angles. Params: angles (degrees).
// Physics: projectile (engine/physics/kinematics.mjs). Trails go through trace.mjs, so `line=pencil` etc. restyle them.
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../../engine/atoms.mjs';
import { guide } from '../../../engine/vectors.mjs';
import { surface } from '../../../engine/surfaces.mjs';
import { trace } from '../../../engine/trace.mjs';
import { projectile } from '../../../engine/physics/kinematics.mjs';

export const G = 9.81, V_ANGLE = 20;
const spec = { dur: 10, t0: 0.8, slow: 0.7 };

function makeDraw(deg) {
  return function draw(e) {
    const { o, P, k, T, t, s, add, W, fmt, clamp, dark } = e, sc = 36, gy = 960, r = 24, x0 = 180, cols = deg.length === 2 ? [ATOM_RED, ATOM_BLUE] : [ATOM_RED, P.extra, ATOM_BLUE];
    const runs = deg.map(a => projectile({ speed: V_ANGLE, angle: (a * Math.PI) / 180, g: G })), Tmax = Math.max(...runs.map(p => p.tFlight));
    const X = p => (x0 + sc * p[0]) * k, Y = p => (gy - r - sc * p[1]) * k;
    add(ballDefs(cols), surface(P, 120 * k, gy * k, 1800 * k, gy * k, { k }));
    runs.forEach((p, i) => {
      const a = (deg[i] * Math.PI) / 180, c = dark(cols[i]);
      add(guide(x0 * k, (gy - r) * k, (x0 + 150 * Math.cos(a)) * k, (gy - r - 150 * Math.sin(a)) * k, { color: c, k, op: 0.55 }));
      const u = clamp(s, 0, p.tFlight);
      if (s > 0) add(trace(o, P, Array.from({ length: 61 }, (_, j) => X2(p.pos((u * j) / 60))), { color: c, width: 3.5, k, seed: 'tr' + i, t, op: 0.85 }));
    });
    function X2(q) { return [X(q), Y(q)]; }
    // Balls differ slightly in size (the steepest throw is the largest, drawn first) so the 30 and 60 degree balls, which land on the same spot, both stay visible. Size carries no physical meaning.
    for (let i = runs.length - 1; i >= 0; i--) { const q = runs[i].pos(clamp(s, 0, runs[i].tFlight)); add(ball(X(q), Y(q), r * k * (1 - (0.3 * (runs.length - 1 - i)) / (runs.length - 1)), cols[i])); }
    runs.forEach((p, i) => { if (s >= p.tFlight) add('<path d="M' + X([p.range, 0]).toFixed(1) + ' ' + (gy * k).toFixed(1) + 'v' + (22 * k).toFixed(1) + '" stroke="' + dark(cols[i]) + '" stroke-width="' + (5 * k).toFixed(1) + '" stroke-linecap="round"/>'); });
    W(1300, 250, T.speed(V_ANGLE), 34, P.ink); W(1300, 295, T.clock(fmt(clamp(s, 0, Tmax), 2)), 34, P.ink);
    let yy = 355;
    // legend: the angle in the ball's colour from the start; range and flight time are added when that ball has landed
    runs.forEach((p, i) => { const landed = s >= p.tFlight; W(1300, yy, deg[i] + '°' + (landed ? ': ' + T.range + ' ' + fmt(p.range) + ' m' : ''), 34, dark(cols[i])); if (landed) W(1300, yy + 38, T.flight + ' ' + fmt(p.tFlight, 2) + ' s', 34, dark(cols[i])); yy += 90; });
    return { s, ranges: runs.map(p => p.range), flights: runs.map(p => p.tFlight), pos: runs.map(p => p.pos(clamp(s, 0, p.tFlight))) };
  };
}
const T30 = 2 * V_ANGLE * Math.sin(Math.PI / 6) / G, T45 = 2 * V_ANGLE * Math.sin(Math.PI / 4) / G, T60 = 2 * V_ANGLE * Math.sin(Math.PI / 3) / G;   // flight times
export const angle = { spec, keys: [0.3, 1.0, T30, 3.0, T60], params: { angles: [30, 60] }, draw: makeDraw([30, 60]) };
export const maxrange = { spec, keys: [0.5, 1.5, T30, T45, T60], params: { angles: [30, 45, 60] }, draw: makeDraw([30, 45, 60]) };
