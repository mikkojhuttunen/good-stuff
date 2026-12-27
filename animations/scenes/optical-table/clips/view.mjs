// A Michelson interferometer: the plan view of the drawing turns into the view in the lab, while light pulses run through it.
import { eio, seg, lerp, anchoredLabel } from '../../../engine/core.mjs';
import { camera, fitScale, tableTop, scene, alongPaths } from '../../../engine/table3d.mjs';
import { michelson, MICHELSON as M } from '../setups.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 5.6, 6.55, 7.9, 9.05];
const SPEED = 130, GAP = 5;   // mm of path per second of video; seconds between pulses

export function draw(e) {
  const { o, P, k, T, s, add } = e, u = eio(seg(s, 1.5, 5)), dir = { az: lerp(0, 28, u), el: lerp(90, 36, u) };
  const cam = camera({ ...dir, scale: fitScale(dir, M.w, M.d, 1600, 710) * k, at: [960 * k, 605 * k], centre: [M.w / 2, M.d / 2] });
  const { parts, paths } = michelson(), pulses = s < 0 ? [] : alongPaths(paths, (s % GAP) * SPEED);
  add(tableTop(cam, P, M.w, M.d, k), scene(cam, P, parts, paths, { k, pulses }));
  const L = (at, z, dx, dy, str, anchor = 'middle') => { const c = cam.p([...at, z]); add(anchoredLabel(P, o, c[0] + dx * k, c[1] + dy * k, str, 34, P.ink, anchor)); };
  L(parts[0].at, parts[0].top, 0, -52 - 10 * u, T.laser); L(M.bs, 0, -44 + 6 * u, lerp(66, 84, u), T.bs, 'end');
  L(M.m1, parts[2].top, 10, -34 - 24 * (1 - u), T.mirror); L(M.m2, parts[3].top, 62, 12, T.mirror, 'start'); L(M.pd, parts[4].top, 50, 20, T.detector, 'start');
  return { pulses: pulses.length, el: lerp(90, 36, u) };
}
