// board: pictures for mathematics, drawn on the graphs of plot.mjs. Same rules as the other tools (demos/README.md).
//   lineAt, slopeTriangle    a line with a given slope through a point; the triangle that shows dx and dy
//   strips, area             rectangles of a Riemann sum; the area under a curve (parts below the axis are hatched)
//   unitCircle               circle, angle, and the cosine and sine as lengths
//   surface                  z = f(x, y) as a net in oblique view, with a cut in the x or y direction and its tangent
// tf maps [x, y] to pixels (from plot()). k is the page scale.
import { r1, poly, anchoredLabel } from './core.mjs';
import { mix } from './atoms.mjs';
import { camera } from './table3d.mjs';
import { partials } from './physics/calculus.mjs';

const line = (pts, col, w, extra = '') => '<path d="' + poly(pts) + '" fill="none" stroke="' + col + '" stroke-width="' + r1(w) + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>';
export const dot = (p, col, k = 1, r = 11) => '<circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(r * k) + '" fill="' + col + '"/>';
export const dotted = (pts, col, k = 1, w = 3) => line(pts, col, w * k, 'stroke-opacity=".6" stroke-dasharray="' + r1(2 * k) + ' ' + r1(10 * k) + '"');

// The straight line y = y0 + m (x - x0), cut to the graph's limits.
export function lineAt(tf, [x0, y0], m, { xlim, ylim, color, k = 1, width = 4 }) {
  let [a, b] = xlim; if (Math.abs(m) > 1e-12) { const u = [(ylim[0] - y0) / m + x0, (ylim[1] - y0) / m + x0].sort((p, q) => p - q); a = Math.max(a, u[0]); b = Math.min(b, u[1]); }
  return a < b ? line([[a, y0 + m * (a - x0)], [b, y0 + m * (b - x0)]].map(tf), color, width * k) : '';
}
export function slopeTriangle(P, o, { tf, p, q, k = 1, dx = 'Δx', dy = 'Δy', min = 26 }) {
  const a = tf(p), b = tf(q), c = tf([q[0], p[1]]), size = (30 * k * 1920) / o.width, up = b[1] < a[1] ? 1 : -1;
  return '<path d="' + poly([a, c, b]) + 'Z" fill="' + P.extra + '" fill-opacity=".16"/>' + line([a, c], P.accent, 5 * k) + line([c, b], P.extra, 5 * k)
    + (Math.abs(c[0] - a[0]) > min * k ? anchoredLabel(P, o, (a[0] + c[0]) / 2, a[1] + (up > 0 ? 38 : -16) * k, dx, size, P.accent, 'middle') : '') + (Math.abs(b[1] - c[1]) > min * k ? anchoredLabel(P, o, c[0] + 14 * k, (b[1] + c[1]) / 2 + 10 * k, dy, size, mix(P.extra, P.ink, 0.75)) : '');
}
export function strips(P, { tf, list, k = 1 }) {
  const thin = Math.abs(tf([list[0].w, 0])[0] - tf([0, 0])[0]) < 14 * k;
  return list.map(({ x, w, y }) => { const [x0, y0] = tf([x, 0]), [x1, y1] = tf([x + w, y]); return '<rect x="' + r1(x0) + '" y="' + r1(Math.min(y0, y1)) + '" width="' + r1(x1 - x0) + '" height="' + r1(Math.abs(y1 - y0)) + '" fill="' + (y < 0 ? P.main : P.lens || P.accent) + '" fill-opacity="' + (y < 0 ? 0.3 : 0.75) + '" stroke="' + (P.lensEdge || P.accent) + '" stroke-width="' + r1((thin ? 1 : 2.5) * k) + '"/>'; }).join('');
}
export function area(P, { tf, f, a, b, k = 1, n = 160 }) {
  if (b - a < 1e-9) return ''; const xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), part = s => '<path d="' + poly([[a, 0], ...xs.map(x => [x, s > 0 ? Math.max(0, f(x)) : Math.min(0, f(x))]), [b, 0]].map(tf)) + 'Z" fill="' + (s > 0 ? P.lens || P.accent : P.main) + '" fill-opacity="' + (s > 0 ? 0.75 : 0.25) + '"/>';
  const neg = xs.filter(x => f(x) < -1e-9); let hatch = ''; for (let i = 0; i < neg.length; i += 4) hatch += line([[neg[i], 0], [neg[i], f(neg[i])]].map(tf), P.main, 1.5 * k);
  return (xs.some(x => f(x) > 0) ? part(1) : '') + (neg.length ? part(-1) + hatch : '');
}
export function unitCircle(P, o, { x, y, r = 210, k = 1, angle = 0, names = ['cos', 'sin'] }) {
  const R = r * k, c = Math.cos(angle), s = Math.sin(angle), p = [x + R * c, y - R * s], ink = P.ink, sz = (30 * k * 1920) / o.width, turn = ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), q = 0.24 * R;
  const arc = turn > 0.02 ? '<path d="M' + r1(x + q) + ' ' + r1(y) + 'A' + r1(q) + ' ' + r1(q) + ' 0 ' + (turn > Math.PI ? 1 : 0) + ' 0 ' + r1(x + q * c) + ' ' + r1(y - q * s) + '" fill="none" stroke="' + ink + '" stroke-width="' + r1(3 * k) + '"/>' : '';
  return { svg: line([[x - 1.18 * R, y], [x + 1.18 * R, y]], ink, 2.5 * k, 'stroke-opacity=".5"') + line([[x, y + 1.18 * R], [x, y - 1.18 * R]], ink, 2.5 * k, 'stroke-opacity=".5"') + '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(R) + '" fill="none" stroke="' + ink + '" stroke-width="' + r1(4 * k) + '"/>' + arc
    + line([[x, y], p], ink, 4 * k) + line([[x, y], [p[0], y]], P.accent, 7 * k) + line([[p[0], y], p], P.main, 7 * k)
    + (Math.abs(c) > 0.3 ? anchoredLabel(P, o, x + (R * c) / 2, y + (s >= 0 ? 38 : -16) * k, names[0], sz, P.accent, 'middle') : '') + (Math.abs(s) > 0.25 ? anchoredLabel(P, o, p[0] - (c >= 0 ? 14 : -14) * k, y - (R * s) / 2 + (s > 0 ? 24 : -4) * k, names[1], sz, P.main, c >= 0 ? 'end' : 'start') : ''), point: p };
}

// cut: { dir: 'x' | 'y', at: the fixed coordinate, u: where the point is, show: 0..1 }. lim: [x0, x1, y0, y1].
export function surface(P, o, { f, lim, at, scale, k = 1, az = 32, el = 30, n = 18, cut = null, names = ['x', 'y'], tangent = 0.7 }) {
  const [x0, x1, y0, y1] = lim, cam = camera({ az, el, scale: scale * k, at, centre: [(x0 + x1) / 2, (y0 + y1) / 2] }), px = (x, y, z = f(x, y)) => cam.p([x, y, z]), X = i => x0 + ((x1 - x0) * i) / n, Y = j => y0 + ((y1 - y0) * j) / n;
  const zs = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) zs.push(f(X(i), Y(j))); const lo = Math.min(...zs), hi = Math.max(...zs), quads = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const m = [(X(i) + X(i + 1)) / 2, (Y(j) + Y(j + 1)) / 2], front = !!cut && (cut.dir === 'x' ? m[1] < cut.at : m[0] < cut.at), z = (f(...m) - lo) / (hi - lo), op = front ? 1 - 0.78 * (cut.show ?? 1) : 1;
    quads.push({ front, far: cam.far(m), svg: '<path d="' + poly([px(X(i), Y(j)), px(X(i + 1), Y(j)), px(X(i + 1), Y(j + 1)), px(X(i), Y(j + 1))]) + 'Z" fill="' + mix(P.lens || P.accent, P.ground, 0.25 + 0.75 * z) + '" stroke="' + (P.lensEdge || P.accent) + '" stroke-width="' + r1(1.2 * k) + '" stroke-opacity="' + r1(op * 7) / 10 + '" fill-opacity="' + r1(op * 10) / 10 + '" stroke-linejoin="round"/>' });
  }
  quads.sort((a, b) => b.far - a.far); const paint = s => quads.filter(q => q.front === s).map(q => q.svg).join(''), floor = '<path d="' + poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => px(...p, 0))) + 'Z" fill="' + mix(P.ink, P.ground, 0.06) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2.5 * k) + '" stroke-linejoin="round"/>';
  const sz = (36 * k * 1920) / o.width, L = (x, y, s, dy) => { const p = px(x, y, 0); return anchoredLabel(P, o, p[0], p[1] + dy * k, s, sz, P.ink, 'middle'); };
  let mid = '', over = '', values = null;
  if (cut) {
    const inX = cut.dir === 'x', full = t => (inX ? [t, cut.at] : [cut.at, t]), [a, b] = inX ? [x0, x1] : [y0, y1], ts = Array.from({ length: 61 }, (_, i) => a + ((b - a) * i) / 60), op = cut.show ?? 1, col = inX ? P.main : mix(P.extra, P.ink, 0.85), pt = full(cut.u), d = partials(f, ...pt)[inX ? 0 : 1], z = f(...pt), g = tangent;
    mid = '<g opacity="' + r1(op * 10) / 10 + '"><path d="' + poly([px(...full(a), 0), ...ts.map(t => px(...full(t))), px(...full(b), 0)]) + 'Z" fill="' + col + '" fill-opacity=".2" stroke="' + col + '" stroke-width="' + r1(2 * k) + '"/>' + '</g>';
    over = '<g opacity="' + r1(op * 10) / 10 + '">' + line(ts.map(t => px(...full(t))), col, 6 * k) + line([px(...full(cut.u - g), z - g * d), px(...full(cut.u + g), z + g * d)], P.ink, 6 * k) + dotted([px(...pt, 0), px(...pt)], P.ink, k) + dot(px(...pt), P.extra, k, 13) + '</g>'; values = { x: pt[0], y: pt[1], z, d };
  }
  return { svg: floor + paint(false) + mid + paint(true) + over + L((x0 + x1) / 2, y0 - 0.16 * (y1 - y0), names[0], 14) + L(x1 + 0.12 * (x1 - x0), (y0 + y1) / 2, names[1], 14), values, px };
}
// Level curve f(x, y) = level inside lim as short segments [[x, y], [x, y]] (marching squares on an n by n grid).
export function contour(f, [x0, x1, y0, y1], level, n = 60) {
  const X = i => x0 + ((x1 - x0) * i) / n, Y = j => y0 + ((y1 - y0) * j) / n, F = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => f(X(i), Y(j)) - level)), out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hit = [];
    for (let m = 0; m < 4; m++) { const [a, b] = [c[m], c[(m + 1) % 4]], u = F[a[0]][a[1]], v = F[b[0]][b[1]]; if (u > 0 !== v > 0) { const t = u / (u - v); hit.push([X(a[0]) + t * (X(b[0]) - X(a[0])), Y(a[1]) + t * (Y(b[1]) - Y(a[1]))]); } }
    for (let m = 0; m + 1 < hit.length; m += 2) out.push([hit[m], hit[m + 1]]);
  }
  return out;
}
