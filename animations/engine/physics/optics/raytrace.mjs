// optics/raytrace: a geometric ray tracer that works in any dimension (2D for diagrams, 3D for real optics).
// Pure and deterministic. Rays are { o: origin, d: direction, I: intensity (default 1), wl: wavelength (optional) }.
//
// A surface is made by one of the constructors below (segment, plane, sphereCap, tube) and has:
//   hit(o, d) -> { t, n } or null   nearest hit with t > EPS; n is the unit "front" normal
//   type      'refract' (default) | 'mirror' | 'split' | 'absorb'
//   nFront, nBack   refractive index on the side the normal points to / the other side (number or function of wl)
//   R, T      for 'split': reflected and transmitted fractions (default 0.5 / 0.5)
//   fresnel   for 'refract': also send the Fresnel-reflected fraction (unpolarised average) as a child ray
// Results are plain paths, so a scene can draw them as lines in any style.

export const EPS = 1e-9;
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const add = (a, b) => a.map((v, i) => v + b[i]);
export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const scale = (a, s) => a.map((v) => v * s);
export const norm = (a) => Math.sqrt(dot(a, a));
export const unit = (a) => scale(a, 1 / norm(a));
const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];

// ---- surfaces ------------------------------------------------------------------------------------

function make(hit, props = {}) { return { type: 'refract', nFront: 1, nBack: 1, R: 0.5, T: 0.5, ...props, hit }; }

// 2D line segment p0 -> p1. The front normal is the left of the direction of travel p0 -> p1.
export function segment(p0, p1, props) {
  const e = sub(p1, p0), len = norm(e), n = [-e[1] / len, e[0] / len];
  return make((o, d) => {
    const det = cross2(d, e); if (Math.abs(det) < 1e-14) return null;
    const w = sub(p0, o), t = cross2(w, e) / det, u = cross2(w, d) / det;
    return t > EPS && u >= 0 && u <= 1 ? { t, n } : null;
  }, props);
}

// Infinite plane (a line in 2D) through p with front normal n; radius limits it to a disc (a segment in 2D) around p.
export function plane(p, n, props = {}) {
  const nn = unit(n), { radius, ...rest } = props;
  return make((o, d) => {
    const dn = dot(d, nn); if (Math.abs(dn) < 1e-14) return null;
    const t = dot(sub(p, o), nn) / dn; if (!(t > EPS)) return null;
    if (radius !== undefined && norm(sub(add(o, scale(d, t)), p)) > radius) return null;
    return { t, n: nn };
  }, rest);
}

// Sphere (circle in 2D) with centre c and radius r; the front normal points outward. axis + half (radians)
// keep only the cap within the half-angle half around the direction axis seen from the centre (arc in 2D).
export function sphereCap(c, r, props = {}) {
  const { axis, half, ...rest } = props, ax = axis ? unit(axis) : null, cosH = Math.cos(half === undefined ? Math.PI : half);
  return make((o, d) => {
    const oc = sub(o, c), b = dot(d, oc), cc = dot(oc, oc) - r * r, disc = b * b - cc;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    for (const t of [-b - s, -b + s]) {
      if (!(t > EPS)) continue;
      const q = sub(add(o, scale(d, t)), c);
      if (ax && half !== undefined && dot(q, ax) < r * cosH - 1e-12) continue;
      return { t, n: scale(q, 1 / r) };
    }
    return null;
  }, rest);
}

// Open cylinder (rim of a lens, a baffle): axis through base along dir, radius, length. Front normal points outward.
export function tube(base, dir, radius, length, props) {
  const a = unit(dir);
  return make((o, d) => {
    const o0 = sub(o, base), oa = dot(o0, a), da = dot(d, a);
    const op = sub(o0, scale(a, oa)), dp = sub(d, scale(a, da));
    const A = dot(dp, dp); if (A < 1e-14) return null;
    const B = dot(dp, op), C = dot(op, op) - radius * radius, disc = B * B - A * C; if (disc < 0) return null;
    const s = Math.sqrt(disc);
    for (const t of [(-B - s) / A, (-B + s) / A]) {
      if (!(t > EPS)) continue;
      const z = oa + t * da; if (z < 0 || z > length) continue;
      const q = add(op, scale(dp, t));
      return { t, n: scale(q, 1 / radius) };
    }
    return null;
  }, props);
}

// ---- interaction ---------------------------------------------------------------------------------

export const reflectDir = (d, n) => sub(d, scale(n, 2 * dot(d, n)));
const idx = (v, wl) => (typeof v === 'function' ? v(wl) : v);

// Refraction of unit d at a surface with unit normal nn facing against d (d.nn < 0), from index n1 to n2.
// Returns { t, cosi, cost } or null for total internal reflection.
export function refractDir(d, nn, n1, n2) {
  const eta = n1 / n2, cosi = -dot(d, nn), k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  const cost = Math.sqrt(k);
  return { t: unit(add(scale(d, eta), scale(nn, eta * cosi - cost))), cosi, cost };
}

// Fresnel reflectance for unpolarised light.
export function fresnelR(cosi, cost, n1, n2) {
  const rs = ((n1 * cosi - n2 * cost) / (n1 * cosi + n2 * cost)) ** 2, rp = ((n1 * cost - n2 * cosi) / (n1 * cost + n2 * cosi)) ** 2;
  return (rs + rp) / 2;
}

// ---- tracing -------------------------------------------------------------------------------------

// Trace rays through surfaces. Returns paths in a fixed order:
//   [{ pts: [[..], ..], I, hits: [{ index, p, type }], end: 'escaped' | 'absorbed' | 'max' | 'faded', d, born }]
// born = path length travelled before pts[0] (0 for launched rays, the parent's length for split children), for animating a light front.
// A path that splits ends where the child begins; children start with the hit point. extent = length of the last segment.
export function trace(rays, surfaces, { maxHits = 60, minI = 1e-4, extent = 20 } = {}) {
  const out = [], queue = rays.map((r) => ({ pts: [r.o.slice()], o: r.o.slice(), d: unit(r.d), I: r.I === undefined ? 1 : r.I, wl: r.wl, hits: [], born: 0, len: 0 }));
  while (queue.length) {
    const s = queue.shift();
    let end = null;
    while (!end) {
      if (s.I < minI) { end = 'faded'; break; }
      if (s.hits.length >= maxHits) { end = 'max'; break; }
      let best = null, bi = -1;
      surfaces.forEach((surf, i) => { const h = surf.hit(s.o, s.d); if (h && (!best || h.t < best.t)) { best = h; bi = i; } });
      if (!best) { s.pts.push(add(s.o, scale(s.d, extent))); end = 'escaped'; break; }
      const surf = surfaces[bi], p = add(s.o, scale(s.d, best.t));
      s.pts.push(p); s.hits.push({ index: bi, p, type: surf.type }); s.len += best.t;
      const against = dot(s.d, best.n) < 0, nn = against ? best.n : scale(best.n, -1);
      const nA = idx(against ? surf.nFront : surf.nBack, s.wl), nB = idx(against ? surf.nBack : surf.nFront, s.wl);
      s.o = p;
      if (surf.type === 'absorb') { end = 'absorbed'; break; }
      if (surf.type === 'mirror') { s.d = reflectDir(s.d, nn); continue; }
      if (surf.type === 'split') {
        queue.push({ pts: [p], o: p, d: reflectDir(s.d, nn), I: s.I * surf.R, wl: s.wl, hits: [], born: s.born + s.len, len: 0 });
        s.I *= surf.T; continue;
      }
      const rf = refractDir(s.d, nn, nA, nB);
      if (!rf) { s.d = reflectDir(s.d, nn); continue; }                       // total internal reflection
      if (surf.fresnel) {
        const Rf = fresnelR(rf.cosi, rf.cost, nA, nB);
        queue.push({ pts: [p], o: p, d: reflectDir(s.d, nn), I: s.I * Rf, wl: s.wl, hits: [], born: s.born + s.len, len: 0 });
        s.I *= 1 - Rf;
      }
      s.d = rf.t;
    }
    out.push({ pts: s.pts, I: s.I, hits: s.hits, end, d: s.d, born: s.born });
  }
  return out;
}

// Where a path crosses the plane/line  x_axis = value  after its last hit, or null. (axis = coordinate index)
export function crossing(path, axis, value) {
  const n = path.pts.length, a = path.pts[n - 2], b = path.pts[n - 1];
  if (n < 2 || a[axis] === b[axis]) return null;
  const u = (value - a[axis]) / (b[axis] - a[axis]);
  return u >= 0 ? add(a, scale(sub(b, a), u)) : null;
}
