// The mirror turns by an angle and the reflected beam turns by twice that angle.
import { anchoredLabel, poly, r1 } from '../../../engine/core.mjs';
import { camera, fitScale, tableTop, scene, BEAM } from '../../../engine/table3d.mjs';
import { tilt, TILT as M } from '../setups.mjs';

export const spec = { dur: 9, t0: 0.5, slow: 1 };
export const keys = [0, 0.7, 2, 4, 6];
const MAX = 8, PERIOD = 8;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, dark } = e, deg = MAX * Math.sin(2 * Math.PI * Math.max(0, Math.min(PERIOD, s)) / PERIOD), r = tilt(deg);
  const dir = { az: 28, el: 40 }, cam = camera({ ...dir, scale: fitScale(dir, M.w, M.d, 1600, 690) * k, at: [780 * k, 625 * k], centre: [M.w / 2, M.d / 2] });
  add(tableTop(cam, P, M.w, M.d, k), scene(cam, P, r.parts, r.paths, { k }));
  const a = cam.p([...M.m, BEAM]), b = cam.p([...M.hit, BEAM]), c = cam.p([...r.spot, BEAM]);
  add('<path d="' + poly([a, b]) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".55" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(10 * k) + '" stroke-linecap="round"/>');
  add('<circle cx="' + r1(c[0]) + '" cy="' + r1(c[1]) + '" r="' + r1(11 * k) + '" fill="' + P.extra + '" stroke="' + P.ground + '" stroke-width="' + r1(2.5 * k) + '"/>');
  const sg = x => (Math.abs(x) < 0.05 ? '' : x > 0 ? '+' : '−') + fmt(Math.abs(x), 1) + '°';
  W(1440, 330, T.mirrorTurns, 36, P.accent); W(1440, 390, sg(deg), 52, P.accent);
  W(1440, 490, T.beamTurns, 36, dark(P.main)); W(1440, 550, sg(r.beam), 52, dark(P.main));
  const l = cam.p([...r.parts[0].at, r.parts[0].top]); add(anchoredLabel(P, o, l[0], l[1] - 60 * k, T.laser, 34, P.ink, 'middle'));
  return { deg, beam: r.beam, spot: r.spot };
}
