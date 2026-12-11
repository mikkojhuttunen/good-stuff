// Shared shape primitives for every style in graphics-styles.
// Pure geometry: each function returns SVG path data (string) or point lists. No colours, no
// stroke widths, no text: styles decide how to paint. Dependency-free ES module (browser + Node).
//
// Used by: styles/photonics-infographics/js (its Prim layer paints these shapes).
// Intended for: the drawing applet and the future simplification engine (fit regions to these).
//
// Conventions: SVG coordinates (y down), angles in degrees, counter-clockwise on screen = negative.

const r2 = v => Math.round(v * 100) / 100;
const fmt = v => String(r2(v));
const P = (x, y) => `${fmt(x)},${fmt(y)}`;
const rad = d => d * Math.PI / 180;

/** Points -> closed path data. */
export const polyD = pts => 'M' + pts.map(([x, y]) => P(x, y)).join(' L') + ' Z';
/** Points -> SVG points attribute. */
export const polyPoints = pts => pts.map(([x, y]) => P(x, y)).join(' ');

// ---------------------------------------------------------------- basic

/** Rectangle; rx clamps to half the short side. */
export function rect(x, y, w, h, rx = 0) {
  return { x, y, w, h, rx: Math.min(rx, w / 2, h / 2) };
}

/** Fully rounded bar (pill) inside a box. */
export function pill(x, y, w, h) { return rect(x, y, w, h, Math.min(w, h) / 2); }

/** Capsule of width `th` between two arbitrary points (rods, fibres, beams with round ends). */
export function capsule(x1, y1, x2, y2, th) {
  const a = Math.atan2(y2 - y1, x2 - x1), r = th / 2, nx = -Math.sin(a) * r, ny = Math.cos(a) * r;
  return `M${P(x1 + nx, y1 + ny)} L${P(x2 + nx, y2 + ny)} A${fmt(r)},${fmt(r)} 0 0 0 ${P(x2 - nx, y2 - ny)} ` +
    `L${P(x1 - nx, y1 - ny)} A${fmt(r)},${fmt(r)} 0 0 0 ${P(x1 + nx, y1 + ny)} Z`;
}

/** Regular polygon (n sides), first vertex at angle `rot` (deg). */
export function regularPolygon(cx, cy, r, n, rot = -90) {
  return Array.from({ length: n }, (_, i) => {
    const a = rad(rot + 360 * i / n); return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

// ---------------------------------------------------------------- rings and sectors

/** Lower-left quarter annulus centred on (cx,cy) (photonics size scales). */
export function quarterRing(cx, cy, rOut, th) {
  const rIn = rOut - th;
  return `M${cx - rOut},${cy} A${rOut},${rOut} 0 0 0 ${cx},${cy + rOut} L${cx},${cy + rIn} A${rIn},${rIn} 0 0 1 ${cx - rIn},${cy} Z`;
}

/** General annulus sector from angle a0 to a1 (deg, clockwise on screen). Generalises quarterRing. */
export function ringSector(cx, cy, rOut, rIn, a0, a1) {
  const pt = (r, a) => P(cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a)));
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  if (rIn <= 0) return `M${P(cx, cy)} L${pt(rOut, a0)} A${fmt(rOut)},${fmt(rOut)} 0 ${large} 1 ${pt(rOut, a1)} Z`;
  return `M${pt(rOut, a0)} A${fmt(rOut)},${fmt(rOut)} 0 ${large} 1 ${pt(rOut, a1)} L${pt(rIn, a1)} ` +
    `A${fmt(rIn)},${fmt(rIn)} 0 ${large} 0 ${pt(rIn, a0)} Z`;
}

/** Nested quarter rings whose thickness is proportional to values -> [[rOut, th]]. */
export function ringScale(cx, xs, values, pxPerUnit, minPx = 1.5) {
  return xs.map((xc, i) => { const th = Math.max(values[i] * pxPerUnit, minPx); return [cx - (xc - th / 2), th]; });
}

// ---------------------------------------------------------------- optics

/** Biconvex lens silhouette (quadratic). */
export function lens(x, y, w, h) {
  return `M${x - w / 2},${y} Q${x},${y - h} ${x + w / 2},${y} Q${x},${y + h} ${x - w / 2},${y} Z`;
}

/** Lens with separate bulges: positive = convex, negative = concave, per side (meniscus, plano, ...).
 *  Vertical lens of height h centred at (x,y); t = centre thickness at zero bulge. */
export function lensGeneral(x, y, h, t, bulgeL, bulgeR) {
  const xl = x - t / 2, xr = x + t / 2, top = y - h / 2, bot = y + h / 2;
  return `M${P(xl, top)} L${P(xr, top)} Q${P(xr + 2 * bulgeR, y)} ${P(xr, bot)} L${P(xl, bot)} Q${P(xl - 2 * bulgeL, y)} ${P(xl, top)} Z`;
}

/** Vertical curved mirror / coupler bowing right by `bow`. */
export function curvedBar(x, y, h, bow, th) {
  return `M${x},${y - h / 2} Q${x + bow},${y} ${x},${y + h / 2} L${x + th},${y + h / 2} Q${x + bow + th},${y} ${x + th},${y - h / 2} Z`;
}

/** Trapezoid beam from a top width to a bottom width (focusing / diverging beam). */
export function taperedBeam(xt, yt, wt, xb, yb, wb) {
  return [[xt - wt / 2, yt], [xt + wt / 2, yt], [xb + wb / 2, yb], [xb - wb / 2, yb]];
}

/** Gaussian-beam envelope around an axis from x0 to x1 at height y: waist w0 at xw, Rayleigh range zr.
 *  Returns a closed outline (upper edge forward, lower edge back). */
export function gaussianEnvelope(x0, x1, y, xw, w0, zr, n = 40) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, w = w0 * Math.sqrt(1 + ((x - xw) / zr) ** 2);
    up.push([x, y - w]); lo.unshift([x, y + w]);
  }
  return up.concat(lo);
}

// ---------------------------------------------------------------- arrows and rays

/** Chevron ray: shaft end (stops 2 px short of the tip) and the two open-head points. */
export function chevron(x1, y1, x2, y2, head, angDeg) {
  const th = Math.atan2(y2 - y1, x2 - x1);
  const shaft = [x1, y1, x2 - Math.cos(th) * 2, y2 - Math.sin(th) * 2];
  const wings = [-1, 1].map(s => [x2 + head * Math.cos(th + Math.PI + s * rad(angDeg)), y2 + head * Math.sin(th + Math.PI + s * rad(angDeg))]);
  return { shaft, wings, tip: [x2, y2] };
}

/** Solid horizontal block arrow from x1 to x2 at height y. */
export function blockArrow(x1, y, x2, shaft = 6, head = 10) {
  const s = x2 >= x1 ? 1 : -1;
  return [[x1, y - shaft / 2], [x2 - s * head, y - shaft / 2], [x2 - s * head, y - head], [x2, y],
    [x2 - s * head, y + head], [x2 - s * head, y + shaft / 2], [x1, y + shaft / 2]];
}

/** Block arrow in any direction (generalises blockArrow). */
export function blockArrowAt(x1, y1, x2, y2, shaft = 6, head = 10) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
  return blockArrow(0, 0, L, shaft, head).map(([u, v]) => [x1 + u * c - v * s, y1 + u * s + v * c]);
}

/** Filled triangular arrowhead at (x2,y2) pointing along (x1,y1)->(x2,y2). */
export function arrowHead(x1, y1, x2, y2, len, halfWidth) {
  const a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - len * Math.cos(a), by = y2 - len * Math.sin(a);
  return [[x2, y2], [bx - halfWidth * Math.sin(a), by + halfWidth * Math.cos(a)], [bx + halfWidth * Math.sin(a), by - halfWidth * Math.cos(a)]];
}

/** Circular arc (for arc arrows, angle marks): path data from a0 to a1 (deg). */
export function arc(cx, cy, r, a0, a1) {
  const p = a => P(cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a)));
  return `M${p(a0)} A${fmt(r)},${fmt(r)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`;
}

/** Sine wave polyline along a segment (light waves, oscillations). */
export function wave(x1, y1, x2, y2, amp, wavelength, n = 64, phase = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = L * i / n, v = amp * Math.sin(2 * Math.PI * u / wavelength + phase);
    return [x1 + u * Math.cos(a) - v * Math.sin(a), y1 + u * Math.sin(a) + v * Math.cos(a)];
  });
}

/** Zig-zag "photon" squiggle ending in a direction (emission marks). */
export function zigzag(x1, y1, x2, y2, amp, teeth) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), pts = [[x1, y1]];
  for (let i = 1; i < 2 * teeth; i++) {
    const u = L * i / (2 * teeth), v = (i % 2 ? amp : -amp);
    pts.push([x1 + u * Math.cos(a) - v * Math.sin(a), y1 + u * Math.sin(a) + v * Math.cos(a)]);
  }
  pts.push([x2, y2]); return pts;
}

// ---------------------------------------------------------------- decorative / composite

/** Star-burst (sun, flash, spark) as points. */
export function starburst(x, y, r, n = 16) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = Math.PI * i / n, rr = r * (i % 4 === 0 ? 1.18 : (i % 2 === 0 ? 1 : .42));
    p.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]);
  }
  return p;
}

/** Coil (flash lamp, inductor): ellipse centres [cx, cy, rx, ry]. */
export function coil(x, y, loops, rx, ry, pitch) {
  return Array.from({ length: loops }, (_, k) => [x + (k - (loops - 1) / 2) * pitch, y, rx, ry]);
}

/** Stack of strips (multilayer mirror, solar cell): rects with colour index. */
export function stripStack(x, y, w, n, h) {
  return Array.from({ length: n }, (_, i) => ({ ...rect(x, y + i * h, w, h), i }));
}

export const SHAPES = [
  'rect', 'pill', 'capsule', 'regularPolygon', 'quarterRing', 'ringSector', 'ringScale', 'lens', 'lensGeneral',
  'curvedBar', 'taperedBeam', 'gaussianEnvelope', 'chevron', 'blockArrow', 'blockArrowAt', 'arrowHead', 'arc',
  'wave', 'zigzag', 'starburst', 'coil', 'stripStack',
];
