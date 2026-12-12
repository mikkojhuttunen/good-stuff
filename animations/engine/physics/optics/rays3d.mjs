// optics/rays3d: helpers for 3D ray tracing: bundles, spherical lenses, spot diagrams and a simple projection to 2D.
// Optical axis is x (light travels to +x); y and z are transverse. Uses the tracer in raytrace.mjs.

import { sphereCap, plane, tube, add, sub, scale, dot, norm, unit } from './raytrace.mjs';

// Parallel beam: rings of rays inside radius rMax, all travelling along +x from the plane x = x0.
// Deterministic hexapolar pattern: ring k has 6k rays (centre ray first).
export function beam(rings, { x0 = 0, rMax = 1, dir = [1, 0, 0], wl } = {}) {
  const rays = [{ o: [x0, 0, 0], d: dir, I: 1, wl }];
  for (let k = 1; k <= rings; k++) {
    const r = (rMax * k) / rings;
    for (let j = 0; j < 6 * k; j++) { const a = (2 * Math.PI * j) / (6 * k); rays.push({ o: [x0, r * Math.cos(a), r * Math.sin(a)], d: dir, I: 1, wl }); }
  }
  return rays;
}

// Rays from a point source into a cone of half-angle alpha around +x, same hexapolar pattern.
export function cone(p, rings, alpha, wl) {
  const rays = [{ o: p.slice(), d: [1, 0, 0], I: 1, wl }];
  for (let k = 1; k <= rings; k++) {
    const th = (alpha * k) / rings;
    for (let j = 0; j < 6 * k; j++) { const a = (2 * Math.PI * j) / (6 * k); rays.push({ o: p.slice(), d: [Math.cos(th), Math.sin(th) * Math.cos(a), Math.sin(th) * Math.sin(a)], I: 1, wl }); }
  }
  return rays;
}

// Spherical lens with its axis along x: surfaces at x - d/2 (radius R1) and x + d/2 (radius R2), aperture radius ap,
// glass index n in a medium nOut. R > 0: centre to the right. Rim is an absorbing tube. Returns surfaces in light order.
export function sphericalLens({ x = 0, R1 = Infinity, R2 = Infinity, d = 0.1, ap = 0.5, n = 1.5, nOut = 1 }) {
  const surf = (xv, R, left, right) => {
    if (!isFinite(R)) return plane([xv, 0, 0], [-1, 0, 0], { radius: ap, nFront: left, nBack: right });
    const axis = [-Math.sign(R), 0, 0], inFront = axis[0] < 0 ? left : right, inBack = axis[0] < 0 ? right : left;
    return sphereCap([xv + R, 0, 0], Math.abs(R), { axis, half: Math.asin(Math.min(1, ap / Math.abs(R))), nFront: inFront, nBack: inBack });
  };
  const x1 = x - d / 2, x2 = x + d / 2;
  const edge = (xv, R) => (isFinite(R) ? xv + R - Math.sign(R) * Math.sqrt(R * R - ap * ap) : xv);
  const e1 = edge(x1, R1), e2 = edge(x2, R2);
  if (e2 - e1 <= 0) throw new Error('sphericalLens: aperture too large for the thickness (negative edge thickness); increase d or lower ap');
  const rim = tube([Math.min(e1, e2), 0, 0], [1, 0, 0], ap, Math.abs(e2 - e1), { type: 'absorb' });
  return [surf(x1, R1, nOut, n), surf(x2, R2, n, nOut), rim];
}

// A screen (absorbing disc) at x = xs, radius r.
export const screen = (xs, r = 10) => plane([xs, 0, 0], [-1, 0, 0], { radius: r, type: 'absorb' });

// Points where paths end on the screen: spot diagram [[y, z], ...] (paths whose last hit is the screen index).
export function spots(paths, screenIndex) {
  return paths.filter((p) => p.hits.length && p.hits.at(-1).index === screenIndex && p.end === 'absorbed').map((p) => [p.pts.at(-1)[1], p.pts.at(-1)[2]]);
}
export const rmsRadius = (pts) => { const cy = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length; return Math.sqrt(pts.reduce((s, p) => s + (p[0] - cy) ** 2 + (p[1] - cz) ** 2, 0) / pts.length); };

// Orthographic view of a 3D point: rotate by yaw about the vertical axis (z up in the picture's sense: y) then pitch;
// returns [u, v] to draw with an ordinary 2D tf. Axis x runs to the right at yaw = pitch = 0.
export function project(p, { yaw = 0.5, pitch = 0.35 } = {}) {
  const [x, y, z] = p, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const xr = x * cy + z * sy, zr = -x * sy + z * cy;
  return [xr, y * cp - zr * sp];
}
export { unit, norm, dot, sub, add, scale };
