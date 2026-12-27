// The two set-ups as parts on the table (mm), traced with the shared ray tracer. No drawing here.
import { trace } from '../../engine/physics/optics/raytrace.mjs';
import { laser, mirror, cube, screen, detector, aim } from '../../engine/table3d.mjs';

const run = (parts, src) => ({ parts, paths: trace([src.ray], parts.flatMap(p => p.surfaces), { minI: 0.01, extent: 60 }) });

// Michelson interferometer with equal arms.
export const MICHELSON = { w: 520, d: 380, bs: [280, 170], m1: [440, 170], m2: [280, 330], pd: [280, 40] };
export function michelson() {
  const { bs, m1, m2, pd } = MICHELSON, src = laser({ at: [130, 170] });
  return run([src, cube({ at: bs }), mirror({ at: m1, a: aim(bs, m1, bs) }), mirror({ at: m2, a: aim(bs, m2, bs) }), detector({ at: pd, a: Math.PI / 2 })], src);
}

// One mirror steers the beam onto a screen; tilt (degrees) turns the mirror from its aligned angle.
export const TILT = { w: 520, d: 380, exit: [130, 80], m: [340, 80], hit: [340, 320] };
export function tilt(deg) {
  const { exit, m, hit } = TILT, src = laser({ at: exit });
  const s = run([src, mirror({ at: m, a: aim(exit, m, hit) + deg * Math.PI / 180 }), screen({ at: hit, a: -Math.PI / 2, width: 220 })], src);
  const p = s.paths[0], end = p.pts.at(-1);
  return { ...s, spot: end, beam: Math.atan2(p.d[1], p.d[0]) * 180 / Math.PI - 90 };
}
