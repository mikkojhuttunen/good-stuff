// line-styles.mjs: pluggable line styles for the animation engines (dependency-free ES module).
//
//   drawLine(name, ctx) -> SVG string            ctx = { pts, color, width, t, seed, uid, ink, opts }
//   registerLineStyle(name, fn)                  fn(ctx) -> SVG string (may start with its own <defs>)
//
// pts: [[x, y], ...] the line's centre in SVG units; width: nominal line width; t: seconds (for
// boil: lines that redraw a few times a second like hand animation); seed: any number or string,
// stable per line; uid: prefix for ids (filters); ink: dark colour for edges; opts: style options.
// Everything is deterministic: the same ctx gives the same string.
// Built in: plain, pencil, nib (broad calligraphic pen), beads (pen dabs), grain (SVG filter).

const r1 = (v) => Math.round(v * 10) / 10;

export function rng(seed) {   // mulberry32
  let a = typeof seed === 'number' ? (seed * 2654435761) >>> 0 : [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 7);
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Smooth value noise along the line (so wobble bends, rather than jitters point by point).
function noise1(r, n, scale) {
  const knots = Array.from({ length: Math.ceil(n / scale) + 2 }, () => r() * 2 - 1);
  return (i) => { const u = i / scale, k = Math.floor(u), f = u - k, s = f * f * (3 - 2 * f); return knots[k] * (1 - s) + knots[k + 1] * s; };
}
export function dOf(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join(''); }
function normals(pts) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [-dy / L, dx / L, Math.atan2(dy, dx)];
  });
}
// Resample at equal arc length (dabs, dashes).
export function resample(pts, step) {
  const out = [pts[0]]; let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    let s = step - carry;
    while (s <= L) { out.push([x0 + (x1 - x0) * s / L, y0 + (y1 - y0) * s / L]); s += step; }
    carry = L - (s - step);
  }
  return out;
}
const boilSeed = (ctx, fps) => String(ctx.seed) + ':' + (fps ? Math.floor((ctx.t || 0) * fps) % 3 : 0);

export const LINE_STYLES = {
  // Just the line.
  plain(ctx) {
    return '<path d="' + dOf(ctx.pts) + '" fill="none" stroke="' + ctx.color + '" stroke-width="' + r1(ctx.width) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  },

  // Graphite pencil: 2-3 thin overlapping passes, each wobbling smoothly; slightly heavier on one side;
  // boils at 8 fps (three seeded variants) like a hand-animated drawing. opts: passes, wobble, boil.
  pencil(ctx) {
    const o = { passes: 3, wobble: 2.2, boil: 8, ...ctx.opts }, w = ctx.width * 1.25, out = [];
    const r = rng(boilSeed(ctx, o.boil)), N = normals(ctx.pts), n = ctx.pts.length;
    for (let k = 0; k < o.passes; k++) {
      const nz = noise1(r, n, 14 + 6 * r()), off = (k - (o.passes - 1) / 2) * w * 0.35;
      const p = ctx.pts.map((q, i) => { const e = off + o.wobble * nz(i); return [q[0] + N[i][0] * e, q[1] + N[i][1] * e]; });
      const a = k === 0 ? 0.85 : 0.45 + 0.2 * r();
      out.push('<path d="' + dOf(p) + '" fill="none" stroke="' + ctx.color + '" stroke-opacity="' + r1(a) + '" stroke-width="' + r1(w * (k === 0 ? 0.75 : 0.5)) + '" stroke-linecap="round" stroke-linejoin="round"/>');
    }
    return '<g class="ls-pencil">' + out.join('') + '</g>';
  },

  // Broad calligraphic nib (the project's calligraphic rules): a pen tip of width w held at a fixed
  // angle; the line is thick where it runs across the nib and thin along it (min 0.34 w); open lines
  // taper to half width at the ends; a little hand wobble. opts: angle (deg, rising right; 40 like the
// project's icons; 0 makes horizontal lines thinnest), wobble, edge (ink outline).
  nib(ctx) {
    const o = { angle: 40, wobble: 0.8, edge: false, ...ctx.opts }, w = ctx.width * 2.6, a = o.angle * Math.PI / 180;
    const r = rng(boilSeed(ctx, o.boil)), N = normals(ctx.pts), n = ctx.pts.length, nz = noise1(r, n, 18);
    const L = [], R = [];
    ctx.pts.forEach((q, i) => {
      const th = N[i][2], s = Math.max(0.34, Math.abs(Math.sin(th + a)));   // + a: nib rises to the right in SVG's y-down frame
      const end = Math.min(1, Math.min(i, n - 1 - i) / Math.max(1, n * 0.06));
      const h = w / 2 * s * (0.5 + 0.5 * end), e = o.wobble * nz(i);
      L.push([q[0] + N[i][0] * (h + e), q[1] + N[i][1] * (h + e)]);
      R.push([q[0] - N[i][0] * (h - e), q[1] - N[i][1] * (h - e)]);
    });
    const d = dOf(L) + dOf(R.reverse()).replace(/^M/, 'L') + 'Z';
    return '<g class="ls-nib">' + (o.edge ? '<path d="' + d + '" fill="none" stroke="' + (ctx.ink || '#26222e') + '" stroke-width="' + r1(w * 0.3) + '" stroke-linejoin="round"/>' : '') +
      '<path d="' + d + '" fill="' + ctx.color + '" fill-rule="nonzero"/></g>';
  },

  // Pen dabs: flat dots 1.5 : 1 (the project's dab-0 dots, size 65 %), spaced by arc length in
  // proportion to the width, each turned a little by hand. opts: spacing (x width), size, angle.
  beads(ctx) {
    const o = { spacing: 2.1, size: 0.65, angle: 0, jitter: 0.15, ...ctx.opts }, w = ctx.width * 2.2;
    const r = rng(ctx.seed), pts = resample(ctx.pts, Math.max(2, o.spacing * w));
    return '<g class="ls-beads" fill="' + ctx.color + '">' + pts.map((p) => {
      const rx = w * o.size * 0.75 * (1 + o.jitter * (r() - 0.5)), ry = rx / 1.5, rot = o.angle + 20 * (r() - 0.5);
      return '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" transform="rotate(' + r1(rot) + ' ' + r1(p[0]) + ' ' + r1(p[1]) + ')"/>';
    }).join('') + '</g>';
  },

  // Chalk grain through an SVG filter (feTurbulence displaces and breaks the stroke). The one style
  // here that uses a filter: looks rich, costs render time; fine for a few lines. opts: rough, broken.
  grain(ctx) {
    const o = { rough: 2.2, broken: 0.55, ...ctx.opts }, id = (ctx.uid || 'ls') + '-grain', w = ctx.width * 1.6;
    const seed = Math.floor(rng(boilSeed(ctx, o.boil ?? 6))() * 1000);
    return '<defs><filter id="' + id + '" x="-5%" y="-30%" width="110%" height="160%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="' + seed + '" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="' + r1(o.rough * 2) + '" result="d"/>' +
      '<feComponentTransfer in="n" result="m"><feFuncA type="linear" slope="' + r1(1 / o.broken) + '" intercept="' + r1(-0.2) + '"/></feComponentTransfer>' +
      '<feComposite in="d" in2="m" operator="in"/></filter></defs>' +
      '<path d="' + dOf(ctx.pts) + '" fill="none" stroke="' + ctx.color + '" stroke-width="' + r1(w) + '" stroke-linecap="round" filter="url(#' + id + ')"/>';
  },
};

export function registerLineStyle(name, fn) { LINE_STYLES[name] = fn; return fn; }
export function drawLine(name, ctx) { return (LINE_STYLES[name] || LINE_STYLES.plain)(ctx); }
