// space: arrows, faces and boxes in three dimensions, for vectors in space. Uses the camera of table3d.mjs.
//   arrow3(P, o, cam, from, to, { color, k, width, label, off })   arrow between two points [x, y, z]
//   face(cam, pts, { fill, op, stroke, k })                        flat polygon
//   grid(P, cam, [x0, x1, y0, y1], { step, k })                    the plane z = 0
//   box(P, cam, a, b, c, { k, op })                                the box spanned by three vectors from the origin
import { r1, poly, anchoredLabel } from './core.mjs';
import { vector } from './vectors.mjs';
import { mix } from './atoms.mjs';
export function arrow3(P, o, cam, a, b, { color, k = 1, width = 9, label = '', off = [16, -10] } = {}) {
  const p = cam.p(a), q = cam.p(b), short = Math.hypot(q[0] - p[0], q[1] - p[1]) < 6 * k;
  return (short ? '' : vector(p[0], p[1], q[0], q[1], { color, k, width, o })) + (label ? anchoredLabel(P, o, q[0] + off[0] * k, q[1] + off[1] * k, label, (38 * k * 1920) / o.width, color, off[0] < 0 ? 'end' : 'start') : '');
}
export const face = (cam, pts, { fill = 'none', op = 0.4, stroke = 'none', k = 1, width = 3 } = {}) => '<path d="' + poly(pts.map(p => cam.p(p))) + 'Z" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + r1(width * k) + '" stroke-linejoin="round"/>';
export function grid(P, cam, [x0, x1, y0, y1], { step = 1, k = 1 } = {}) {
  let d = ''; for (let x = x0; x <= x1 + 1e-9; x += step) d += poly([cam.p([x, y0, 0]), cam.p([x, y1, 0])]); for (let y = y0; y <= y1 + 1e-9; y += step) d += poly([cam.p([x0, y, 0]), cam.p([x1, y, 0])]);
  return '<path d="' + d + '" fill="none" stroke="' + mix(P.ink, P.ground, 0.25) + '" stroke-width="' + r1(2 * k) + '"/>';
}
export function box(P, cam, a, b, c, { k = 1, op = 0.3 } = {}) {
  const s = (...v) => v.reduce((q, w) => q.map((x, i) => x + w[i]), [0, 0, 0]), O = [0, 0, 0], F = [[O, a, s(a, b), b], [c, s(a, c), s(a, b, c), s(b, c)], [O, a, s(a, c), c], [b, s(a, b), s(a, b, c), s(b, c)], [O, b, s(b, c), c], [a, s(a, b), s(a, b, c), s(a, c)]];
  return F.map((f, i) => face(cam, f, { fill: i < 2 ? P.accent : P.lens || P.accent, op, stroke: P.ink, k })).join('');
}
