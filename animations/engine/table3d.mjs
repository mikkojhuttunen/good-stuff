// table3d: a semi-3D optical table (oblique parallel projection) for set-ups traced with physics/optics/raytrace.mjs.
// Coordinates are millimetres on the table: x to the right, y away from the viewer, z up. Every beam runs at height BEAM.
// The part that is drawn also gives the surfaces the rays meet, so the picture and the physics are the same object.
//   camera({ az, el, scale, at, centre })  az turns the table, el = 90 is a plan view, 30 to 40 looks like the lab
//   fitScale({ az, el }, w, d, W, H)       scale that fits the table into W x H pixels
//   laser, mirror, cube, screen, detector  parts: { surfaces, solids(P), at, top }
//   aim(from, at, to)                      direction a mirror must face to send light from `from` to `to`
//   tableTop(cam, P, w, d), scene(cam, P, parts, paths, k), alongPaths(paths, s)
// Every solid is convex: faces turned away are skipped and the outline is the convex hull, so a solid needs no sorting.
// Solids and short pieces of beam are painted from far to near by table position. Parts placed very close can overlap wrongly.
import { r1, poly } from './core.mjs';
import { mix } from './atoms.mjs';
import { segment } from './physics/optics/raytrace.mjs';
import { cubeBeamSplitter } from './physics/optics/parts.mjs';

export const BEAM = 62;
const RAD = Math.PI / 180, TAU = 2 * Math.PI;

export function camera({ az = 28, el = 34, scale = 2.4, at = [960, 640], centre = [0, 0] } = {}) {
  const ca = Math.cos(az * RAD), sa = Math.sin(az * RAD), ce = Math.cos(el * RAD), se = Math.sin(el * RAD);
  const far = p => p[0] * sa + p[1] * ca, u0 = centre[0] * ca - centre[1] * sa, v0 = far(centre);
  return {
    p: ([x, y, z = 0]) => [at[0] + scale * (x * ca - y * sa - u0), at[1] - scale * ((far([x, y]) - v0) * se + z * ce)],
    far, scale, view: [-sa * ce, -ca * ce, se],   // unit vector from the table towards the viewer
  };
}

// Scale (px per mm) at which a table of w x d mm fills a box of W x H pixels from the given direction.
export function fitScale({ az, el }, w, d, W, H) {
  const c = Math.abs(Math.cos(az * RAD)), s = Math.abs(Math.sin(az * RAD));
  return Math.min(W / (w * c + d * s), H / ((w * s + d * c) * Math.sin(el * RAD) + 14 * Math.cos(el * RAD)));
}

const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const LIGHT = (v => v.map(c => c / Math.hypot(...v)))([-0.45, -0.5, 0.9]);

export function hull(points) {
  const s = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; for (const p of list) { while (h.length > 1 && cross(h.at(-2), h.at(-1), p) <= 1e-6) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(s), ...half(s.reverse())];
}

// A prism: outline polygon `ring` (3D points) pushed along the unit vector n by length h.
function prism(ring, n, h, color, opts = {}) { return { ring, n, h, color, ...opts }; }
const turned = (at, a) => (u, w, z) => [at[0] + u * Math.cos(a) - w * Math.sin(a), at[1] + u * Math.sin(a) + w * Math.cos(a), z];
const box = (at, a, l, w, z, h, color, opts) => { const q = turned(at, a); return prism([q(-l / 2, -w / 2, z), q(l / 2, -w / 2, z), q(l / 2, w / 2, z), q(-l / 2, w / 2, z)], [0, 0, 1], h, color, opts); };
const post = (at, r, z, h, color) => prism(Array.from({ length: 20 }, (_, i) => [at[0] + r * Math.cos(TAU * i / 20), at[1] + r * Math.sin(TAU * i / 20), z]), [0, 0, 1], h, color);
// A disc standing up at beam height. It faces angle a; its front is at distance f from `at` and its thickness is h.
const disc = (at, a, r, f, h, color, opts) => { const q = turned(at, a); return prism(Array.from({ length: 28 }, (_, i) => q(f - h, r * Math.cos(TAU * i / 28), BEAM + r * Math.sin(TAU * i / 28))), [Math.cos(a), Math.sin(a), 0], h, color, opts); };

function drawSolid(cam, P, s, k) {
  const m = s.ring.length, top = s.ring.map(p => p.map((c, i) => c + s.n[i] * s.h)), mid = [0, 1, 2].map(i => s.ring.reduce((a, p) => a + p[i], 0) / m);
  const shade = n => mix(s.color, dot3(n, LIGHT) > 0.55 ? '#FFFFFF' : '#000000', dot3(n, LIGHT) > 0.55 ? 1 - 0.55 * (dot3(n, LIGHT) - 0.55) : 0.72 + 0.28 * Math.max(0, dot3(n, LIGHT)) / 0.55);
  const faces = [], put = (pts, n) => { if (dot3(n, cam.view) > 1e-9) { const c = shade(n); faces.push('<path d="' + poly(pts.map(cam.p)) + 'Z" fill="' + c + '" stroke="' + c + '" stroke-width="' + r1(k) + '" stroke-linejoin="round"/>'); } };
  for (let i = 0; i < m; i++) {
    const a = s.ring[i], b = s.ring[(i + 1) % m], e = b.map((c, j) => c - a[j]);
    let n = [e[1] * s.n[2] - e[2] * s.n[1], e[2] * s.n[0] - e[0] * s.n[2], e[0] * s.n[1] - e[1] * s.n[0]];
    const len = Math.hypot(...n); n = n.map(c => c / len); if (dot3(n, a.map((c, j) => c - mid[j])) < 0) n = n.map(c => -c);
    put([a, b, top[(i + 1) % m], top[i]], n);
  }
  put(s.ring, s.n.map(c => -c)); put(top, s.n);
  const line = '<path d="' + poly(hull([...s.ring, ...top].map(cam.p))) + 'Z" fill="none" stroke="' + (s.edge || P.ink) + '" stroke-width="' + r1((s.width || 2.2) * k) + '" stroke-linejoin="round"/>';
  return '<g' + (s.opacity ? ' opacity="' + s.opacity + '"' : '') + '>' + faces.join('') + line + '</g>';
}

// ---- parts ---------------------------------------------------------------------------------------
const metal = P => mix(P.ink, '#FFFFFF', 0.38), black = P => mix(P.ink, '#FFFFFF', 0.82), glass = P => P.lens || P.accent;
const mount = (P, at, a, up) => [box(at, a, 34, 34, 0, 7, black(P)), post(at, 8.5, 7, 26, black(P)), post(at, 5, 33, up - 33, metal(P))];
const across = (at, a, half, f = 0) => { const q = turned(at, a); return [q(f, half, 0).slice(0, 2), q(f, -half, 0).slice(0, 2)]; };

export const aim = (from, at, to) => { const u = p => { const d = [p[0] - at[0], p[1] - at[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; }, a = u(from), b = u(to); return Math.atan2(a[1] + b[1], a[0] + b[0]); };

// Laser head: `at` is the exit, `a` the direction of the beam. Light coming back stops at the front plate.
export function laser({ at, a = 0, length = 100 }) {
  const c = [at[0] - length / 2 * Math.cos(a), at[1] - length / 2 * Math.sin(a)], q = turned(c, a);
  return {
    kind: 'laser', at: c, top: BEAM + 17, ray: { o: [at[0] + 0.01 * Math.cos(a), at[1] + 0.01 * Math.sin(a)], d: [Math.cos(a), Math.sin(a)], I: 1 },
    surfaces: [segment(...across(at, a, 17), { type: 'absorb', name: 'laser' })],
    solids: P => [...[-32, 32].flatMap(u => mount(P, q(u, 0, 0).slice(0, 2), a, BEAM - 17)), box(c, a, length, 34, BEAM - 17, 34, mix(P.accent, '#FFFFFF', 0.8)), disc(at, a, 5, 2, 2, black(P))],
  };
}
// Mirror in a round mount. It faces angle a; use aim() to find the angle.
export function mirror({ at, a, r = 19 }) {
  return {
    kind: 'mirror', at, top: BEAM + r + 5, surfaces: [segment(...across(at, a, r), { type: 'mirror', name: 'mirror' })],
    solids: P => [...mount(P, at, a, BEAM - r - 5), disc(at, a, r + 5, -1, 9, black(P)), disc(at, a, r, 0, 1, mix(glass(P), '#FFFFFF', 0.75), { edge: P.lensEdge || P.ink })],
  };
}
// 50:50 beamsplitter cube on a small platform; the split goes from its lower left to its upper right corner in the plan view.
export function cube({ at, size = 30, a = 0 }) {
  return {
    kind: 'cube', at, top: BEAM + size / 2, surfaces: cubeBeamSplitter({ centre: at, size, angle: a }).surfaces,
    solids: P => { const q = turned(at, a), h = size / 2, z = BEAM - h;
      return [...mount(P, at, a, z - 4), box(at, a, size + 8, size + 8, z - 4, 4, black(P)), box(at, a, size, size, z, size, glass(P), { opacity: 0.72, edge: P.lensEdge || P.ink }),
        { pane: [q(-h, -h, z), q(h, h, z), q(h, h, z + size), q(-h, -h, z + size)], color: P.lensEdge || P.ink }]; },
  };
}
// White screen, facing angle a.
export function screen({ at, a, width = 200, height = 64 }) {
  return {
    kind: 'screen', at, top: BEAM + height / 2, surfaces: [segment(...across(at, a, width / 2), { type: 'absorb', name: 'screen' })],
    solids: P => { const q = turned(at, a), b = u => q(-2, u, 0).slice(0, 2); return [...[-0.32, 0.32].flatMap(u => mount(P, b(u * width), a, BEAM - height / 2)), box(b(0), a, 4, width, BEAM - height / 2, height, '#F4F6F8')]; },
  };
}
// Detector, facing angle a.
export function detector({ at, a, r = 15 }) {
  return {
    kind: 'detector', at, top: BEAM + r, surfaces: [segment(...across(at, a, r), { type: 'absorb', name: 'detector' })],
    solids: P => [...mount(P, at, a, BEAM - r), disc(at, a, r, 0, 24, black(P)), disc(at, a, r * 0.55, 0.6, 0.6, mix(P.extra, '#FFFFFF', 0.7))],
  };
}

// ---- drawing -------------------------------------------------------------------------------------
export function tableTop(cam, P, w, d, k = 1, pitch = 25) {
  const slab = { ...box([w / 2, d / 2], 0, w, d, -14, 14, mix(P.ink, '#FFFFFF', 0.14)), edge: mix(P.ink, '#FFFFFF', 0.6) }, dots = [];
  const [o, ux, uy] = [[0, 0], [2, 0], [0, 2]].map(cam.p), M = [ux[0] - o[0], ux[1] - o[1], uy[0] - o[0], uy[1] - o[1]];
  for (let x = pitch / 2 + (w % pitch) / 2; x < w; x += pitch) for (let y = pitch / 2 + (d % pitch) / 2; y < d; y += pitch) { const c = cam.p([x, y]); dots.push('<circle r="1" transform="matrix(' + [...M.map(v => Math.round(v * 1000) / 1000), r1(c[0]), r1(c[1])].join(' ') + ')"/>'); }
  return drawSolid(cam, P, slab, k) + '<g fill="' + P.ink + '" fill-opacity=".38">' + dots.join('') + '</g>';
}

// Place on each traced path that light launched at the start has reached after the distance s (mm), with its intensity.
export function alongPaths(paths, s) {
  const out = [];
  for (const p of paths) {
    let u = s - p.born; if (u < 0) continue;
    for (let i = 0; i + 1 < p.pts.length; i++) {
      const a = p.pts[i], b = p.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (u < L) { out.push({ p: [a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L], I: p.Is[i] }); break; }
      u -= L;
    }
  }
  return out;
}

// Paint parts, beams (cut into short pieces) and light pulses from far to near.
export function scene(cam, P, parts, paths, { k = 1, pulses = [], width = 5, step = 6 } = {}) {
  const items = parts.map(q => ({ far: cam.far(q.at), svg: q.solids(P).map(s => s.pane ? '<path d="' + poly(s.pane.map(cam.p)) + 'Z" fill="' + s.color + '" fill-opacity=".22" stroke="' + s.color + '" stroke-width="' + r1(1.6 * k) + '"/>' : drawSolid(cam, P, s, k)).join('') }));
  for (const p of paths) for (let i = 0; i + 1 < p.pts.length; i++) {
    const a = p.pts[i], b = p.pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), at = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, BEAM];
    for (let j = 0; j < n; j++) items.push({ far: cam.far(at((j + 0.5) / n)), svg: '<path d="' + poly([cam.p(at(j / n)), cam.p(at((j + 1) / n))]) + '" fill="none" stroke="' + mix(P.main, P.ground, 0.35 + 0.65 * Math.sqrt(p.Is[i])) + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round"/>' });
  }
  for (const q of pulses) { const c = cam.p([...q.p, BEAM]), r = 15 * k * Math.sqrt(0.35 + 0.65 * q.I); items.push({ far: cam.far(q.p) - step, svg: '<circle cx="' + r1(c[0]) + '" cy="' + r1(c[1]) + '" r="' + r1(r) + '" fill="' + P.extra + '" stroke="' + P.ground + '" stroke-width="' + r1(2.5 * k) + '"/>' }); }
  return items.sort((a, b) => b.far - a.far).map(i => i.svg).join('');
}
