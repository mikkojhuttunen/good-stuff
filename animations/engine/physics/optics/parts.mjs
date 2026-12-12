// optics/parts: ready optical parts for 2D diagrams. Each part gives
//   surfaces   for the tracer (raytrace.mjs), so the picture and the physics are the same object
//   draw(tf, style) -> SVG string   outline drawn from the same geometry
// Optical axis is x (light travels to +x), y is up. tf maps optical [x, y] to pixels.
// Units are the caller's (metres, millimetres, scene units). Dependency-free.

import { segment, sphereCap, add, sub, scale, norm, unit } from './raytrace.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const path = (pts, close) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + (close ? 'Z' : '');
const DEFAULT = { stroke: '#12355B', fill: '#12355B', fillOpacity: 0.12, width: 3 };
const st = (s) => ({ ...DEFAULT, ...s });
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const TAU = 2 * Math.PI;

// Points along a circular arc around c: angles from a0 to a1 (k + 1 points).
function arcPts(c, r, a0, a1, k = 48) { return Array.from({ length: k + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / k; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }); }

// ---- spherical lens ------------------------------------------------------------------------------

// Lens with surfaces at x - d/2 (radius R1) and x + d/2 (radius R2); R > 0 centre to the right, Infinity = flat.
// ap = half height. Surfaces are real spherical arcs, so rays show spherical aberration. Rim absorbs.
export function sphericalLens({ x = 0, R1 = Infinity, R2 = Infinity, d = 0.1, ap = 0.5, n = 1.5, nOut = 1, name = 'lens' }) {
  const x1 = x - d / 2, x2 = x + d / 2;
  const side = (xv, R, leftIdx, rightIdx) => {
    if (!isFinite(R)) return { s: segment([xv, -ap], [xv, ap], { nFront: leftIdx, nBack: rightIdx, name }), pts: [[xv, -ap], [xv, ap]], edge: xv };
    const c = [xv + R, 0], ax = -Math.sign(R), half = Math.asin(Math.min(1, ap / Math.abs(R))), mid = ax > 0 ? 0 : Math.PI;
    const front = ax < 0 ? leftIdx : rightIdx, back = ax < 0 ? rightIdx : leftIdx;
    const pts = arcPts(c, Math.abs(R), mid - half, mid + half), ordered = pts[0][1] <= pts.at(-1)[1] ? pts : pts.slice().reverse();   // bottom to top
    return { s: sphereCap(c, Math.abs(R), { axis: [ax, 0], half, nFront: front, nBack: back, name }), pts: ordered, edge: c[0] + ax * Math.abs(R) * Math.cos(half) };
  };
  const A = side(x1, R1, nOut, n), B = side(x2, R2, n, nOut);
  if (B.edge - A.edge <= 0) throw new Error('sphericalLens: aperture too large for the thickness (the edge would have negative thickness); increase d or lower ap');
  const rimTop = segment([A.edge, ap], [B.edge, ap], { type: 'absorb', name: name + '-rim' }), rimBot = segment([B.edge, -ap], [A.edge, -ap], { type: 'absorb', name: name + '-rim' });
  const m = n / nOut, inv = 1 / R1 - 1 / R2 + ((m - 1) * d) / (m * R1 * R2);
  return {
    kind: 'lens', surfaces: [A.s, B.s, rimTop, rimBot],
    f: 1 / ((m - 1) * inv),
    draw(tf, style) {
      const s = st(style), outline = [...A.pts, ...B.pts.slice().reverse()].map(tf);
      return '<path d="' + path(outline, true) + '" fill="' + s.fill + '" fill-opacity="' + s.fillOpacity + '" stroke="' + s.stroke + '" stroke-width="' + s.width + '" stroke-linejoin="round"/>';
    },
  };
}

// ---- mirrors -------------------------------------------------------------------------------------

// Flat mirror from p0 to p1; light must come from the front (left of p0 -> p1) side, which is drawn plain; the back is hatched.
export function flatMirror({ p0, p1, name = 'mirror' }) {
  const e = sub(p1, p0), len = norm(e), t = unit(e), nrm = [-t[1], t[0]];
  return {
    kind: 'mirror', surfaces: [segment(p0, p1, { type: 'mirror', name })],
    draw(tf, style) {
      const s = st(style), k = Math.max(4, Math.round(len / (0.04 * 4))), ticks = [];
      for (let i = 0; i <= k; i++) { const a = add(p0, scale(e, i / k)); ticks.push(path([tf(a), tf(add(add(a, scale(nrm, -0.05 * len / 4)), scale(t, -0.03 * len / 4)))])); }
      return '<path d="' + path([tf(p0), tf(p1)]) + '" fill="none" stroke="' + s.stroke + '" stroke-width="' + s.width * 1.4 + '" stroke-linecap="round"/><path d="' + ticks.join('') + '" fill="none" stroke="' + s.stroke + '" stroke-width="' + s.width * 0.6 + '" stroke-linecap="round"/>';
    },
  };
}

// Spherical mirror, vertex on the axis at x, radius R (> 0 concave: centre on the side the light comes from).
// light: 'left' (light travels to +x, the usual case) or 'right'. Focus is R / 2 from the vertex toward the light.
export function sphericalMirror({ x = 0, R = 2, ap = 0.5, light = 'left', name = 'mirror' }) {
  const lx = light === 'left' ? -1 : 1, c = [x + lx * R, 0], r = Math.abs(R), axx = -lx * Math.sign(R), half = Math.asin(Math.min(1, ap / r));
  const mid = axx > 0 ? 0 : Math.PI, pts = arcPts(c, r, mid - half, mid + half), ordered = pts[0][1] <= pts.at(-1)[1] ? pts : pts.slice().reverse();
  return {
    kind: 'mirror', f: R / 2, focus: [x + lx * R / 2, 0],
    surfaces: [sphereCap(c, r, { axis: [axx, 0], half, type: 'mirror', name })],
    draw(tf, style) {
      const s = st(style), q = ordered.map(tf), back = ordered.map((p) => add(p, [-axx * 0.06 * ap, 0])).map(tf);
      return '<path d="' + path(q) + '" fill="none" stroke="' + s.stroke + '" stroke-width="' + s.width * 1.4 + '" stroke-linecap="round"/><path d="' + path(back) + '" fill="none" stroke="' + s.stroke + '" stroke-opacity=".5" stroke-width="' + s.width * 0.7 + '"/>';
    },
  };
}

// ---- beamsplitters -------------------------------------------------------------------------------

// Thin plate beamsplitter: a line of length `length` through `centre` at angle (radians from the x axis).
// R, T: reflected and transmitted fractions (R + T < 1 models absorption); phiR, phiT: phase shifts in radians for interference
// (a real plate shifts the reflection by pi on one side, default 0 is the idealised case).
export function plateBeamSplitter({ centre = [0, 0], angle = Math.PI / 4, length = 1, R = 0.5, T = 0.5, phiR = 0, phiT = 0, name = 'bs' }) {
  const h = scale([Math.cos(angle), Math.sin(angle)], length / 2), p0 = sub(centre, h), p1 = add(centre, h);
  return {
    kind: 'beamsplitter', surfaces: [segment(p0, p1, { type: 'split', R, T, phiR, phiT, name })],
    draw(tf, style) {
      const s = st(style);
      return '<path d="' + path([tf(p0), tf(p1)]) + '" fill="none" stroke="' + s.stroke + '" stroke-width="' + s.width * 1.6 + '" stroke-linecap="round" stroke-opacity=".55"/><path d="' + path([tf(p0), tf(p1)]) + '" fill="none" stroke="' + s.fill + '" stroke-width="' + s.width * 0.5 + '" stroke-dasharray="' + s.width * 2 + ' ' + s.width * 2 + '"/>';
    },
  };
}

// Cube beamsplitter: a square of side `size` (glass index n) with the splitting diagonal from its lower left to its upper right
// corner (before rotation by `angle`). Faces refract (with the right normals), so a ray enters and leaves exactly as in the lab.
export function cubeBeamSplitter({ centre = [0, 0], size = 1, angle = 0, n = 1.5, nOut = 1, R = 0.5, T = 0.5, phiR = 0, phiT = 0, name = 'cube' }) {
  const h = size / 2, corners = [[-h, -h], [h, -h], [h, h], [-h, h]].map((p) => add(centre, rot(p, angle)));   // counter-clockwise: left of travel is inside
  const faces = corners.map((p, i) => segment(p, corners[(i + 1) % 4], { nFront: n, nBack: nOut, name: name + '-face' }));
  const diag = segment(corners[0], corners[2], { type: 'split', R, T, phiR, phiT, name: name + '-split' });
  return {
    kind: 'beamsplitter', surfaces: [...faces, diag],
    draw(tf, style) {
      const s = st(style);
      return '<path d="' + path(corners.map(tf), true) + '" fill="' + s.fill + '" fill-opacity="' + s.fillOpacity + '" stroke="' + s.stroke + '" stroke-width="' + s.width + '" stroke-linejoin="round"/><path d="' + path([tf(corners[0]), tf(corners[2])]) + '" fill="none" stroke="' + s.stroke + '" stroke-width="' + s.width * 0.8 + '" stroke-dasharray="' + s.width * 2 + ' ' + s.width * 1.6 + '"/>';
    },
  };
}

// ---- prism ---------------------------------------------------------------------------------------

// Cauchy dispersion n(wl) = A + B / wl^2 (wl in micrometres) as a function of wavelength, for prisms.
export const cauchy = (A, B) => (wl) => A + B / (wl * wl);

// Isosceles prism: apex angle `apex` (radians), apex up at centre + [0, height * 2/3], base below. n may be a number or n(wl).
export function prism({ centre = [0, 0], apex = Math.PI / 3, height = 1, n = 1.5, nOut = 1, name = 'prism' }) {
  const half = height * Math.tan(apex / 2), A = add(centre, [0, (2 * height) / 3]), B = add(centre, [-half, -height / 3]), C = add(centre, [half, -height / 3]);
  const tri = [B, C, A];   // counter-clockwise: inside is on the left
  const faces = tri.map((p, i) => segment(p, tri[(i + 1) % 3], { nFront: n, nBack: nOut, name: name + '-face' }));
  return {
    kind: 'prism', surfaces: faces, corners: tri,
    draw(tf, style) {
      const s = st(style);
      return '<path d="' + path(tri.map(tf), true) + '" fill="' + s.fill + '" fill-opacity="' + s.fillOpacity + '" stroke="' + s.stroke + '" stroke-width="' + s.width + '" stroke-linejoin="round"/>';
    },
  };
}

// A screen / detector: an absorbing segment.
export function screen({ p0, p1, name = 'screen' }) {
  return { kind: 'screen', surfaces: [segment(p0, p1, { type: 'absorb', name })], draw(tf, style) { const s = st(style); return '<path d="' + path([tf(p0), tf(p1)]) + '" fill="none" stroke="' + s.stroke + '" stroke-width="' + s.width * 1.2 + '" stroke-linecap="round"/>'; } };
}

// Collect the surfaces of several parts for the tracer, and draw them all.
export const surfacesOf = (parts) => parts.flatMap((p) => p.surfaces);
export const drawAll = (parts, tf, style) => parts.map((p) => p.draw(tf, style)).join('');
