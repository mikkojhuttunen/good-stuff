// arrows: arrows with a pluggable tip and a shaft in any kit line style. The public repository ships the course tip
// (`stealth`, the TikZ `>=stealth` head); a look module (for example the private graphics-styles `arrow-tips.mjs`) adds
// hand-drawn tips with registerArrowTip, and a scene picks one with the options `arrowTip` and `line` / `arrowLine`.
//
//   arrow(o, P, x1, y1, x2, y2, { color, k, width, tip, bend, both, seed, op, shorten, size }) -> SVG
//     tail (x1,y1) to tip (x2,y2); bend curves the shaft (fraction of the length, sign = side); both puts a tip at the tail too.
//     Tip: o.arrowTip, else the look's default (setArrowDefaults), else 'stealth'. Shaft line style: o.arrowLine, else o.line, else the look's default, else 'plain'.
//   registerArrowTip(name, fn)    fn(ctx) -> { svg, back }
//     ctx = { x, y, ux, uy, nx, ny, size, width, color, ink, seed, k, op, opts, stroke }   (x, y) is the tip point, (ux, uy) points along the arrow,
//     stroke(pts, width, seed) draws a stroke in the look's pen (the registered line style `o.arrowPen`, default 'marker' if present, else 'plain').
//     back: how far (px) behind the tip the shaft should end. Everything is deterministic: same seed, same shape.
import { r1 } from './core.mjs';
import { drawLine, resample, LINE_STYLES } from './line-styles.mjs';

export const ARROW_TIPS = {
  // TikZ stealth: a filled head with the back cut in.
  stealth(c) {
    const hl = c.size, hw = 0.35 * c.size, bx = c.x - c.ux * hl, by = c.y - c.uy * hl, notch = 0.28;
    const pts = [[c.x, c.y], [bx + c.nx * hw, by + c.ny * hw], [c.x - c.ux * hl * (1 - notch), c.y - c.uy * hl * (1 - notch)], [bx - c.nx * hw, by - c.ny * hw]];
    return { svg: '<path d="M' + pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z" fill="' + c.color + '" fill-opacity="' + c.op + '"/>', back: hl * (1 - notch) };
  },
};
export function registerArrowTip(name, fn) { ARROW_TIPS[name] = fn; return fn; }
// Defaults when a scene sets no option. A look module (the private graphics-styles one) calls setArrowDefaults({ tip: 'open', line: 'marker' }) so that
// loading the look is enough: every arrow and vector turns hand-drawn without a scene or option change. Options still win.
export const ARROW_DEFAULTS = { tip: 'stealth', line: null };
export function setArrowDefaults(d) { Object.assign(ARROW_DEFAULTS, d); }
export const arrowRestyled = (o) => !!(o && (o.arrowTip || o.arrowLine)) || ARROW_DEFAULTS.tip !== 'stealth' || !!ARROW_DEFAULTS.line;

// Quadratic shaft from a to b; control point to the side by bend * length.
function shaftPoints(a, b, bend, n = 28) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
  const c = [(a[0] + b[0]) / 2 + nx * bend * L, (a[1] + b[1]) / 2 + ny * bend * L];
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
}

export function arrow(o, P, x1, y1, x2, y2, { color = P && P.ink || '#1F2933', k = 1, width = 4, tip, bend = 0, both = false, seed = 'arrow', op = 1, shorten = 0, size } = {}) {
  const L0 = Math.hypot(x2 - x1, y2 - y1); if (L0 < 8 * k) return '';
  const ux0 = (x2 - x1) / L0, uy0 = (y2 - y1) / L0, sh = shorten * k;
  let a = [x1 + ux0 * sh, y1 + uy0 * sh], b = [x2 - ux0 * sh, y2 - uy0 * sh];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 4 * k) return '';
  const name = tip || o.arrowTip || ARROW_DEFAULTS.tip, T = ARROW_TIPS[name] || ARROW_TIPS.stealth, sz = Math.min((size || 24) * k, L * (both ? 0.4 : 0.6));
  const penName = o.arrowPen || (LINE_STYLES.marker ? 'marker' : 'plain'), uid = (o.uid || 'u') + '-' + seed;
  const w = width * k;
  const stroke = (pts, ww, sd) => drawLine(penName, { pts: resample(pts, Math.max(2, 3 * k)).concat([pts[pts.length - 1]]), color, ink: P && P.ink, width: ww, t: o.t || 0, seed: seed + ':' + sd, uid: uid + sd, opts: { overshootStart: 0.2, overshootEnd: 0, ...(o.arrowOpts || {}) } });
  const pts = bend ? shaftPoints(a, b, bend) : [a, b];
  const dir = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const mk = (end, from, id) => {                       // tip at `end`, arriving from `from`
    const [ux, uy] = dir(from, end);
    return T({ x: end[0], y: end[1], ux, uy, nx: -uy, ny: ux, size: sz, width: w, color, ink: P && P.ink, seed: seed + id, k, op, opts: o.arrowOpts || {}, stroke });
  };
  const n = pts.length, t2 = mk(pts[n - 1], pts[Math.max(0, n - 4)], 'H');
  const t1 = both ? mk(pts[0], pts[Math.min(3, n - 1)], 'T') : null;
  // shorten the shaft by the tip's `back`
  const cut = (arr, back, atEnd) => { if (!back) return arr; const out = atEnd ? arr.slice() : arr.slice().reverse(); let rem = back; while (out.length > 2 && rem > 0) { const p = out[out.length - 1], q = out[out.length - 2], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d <= rem) { out.pop(); rem -= d; } else { out[out.length - 1] = [p[0] + (q[0] - p[0]) * rem / d, p[1] + (q[1] - p[1]) * rem / d]; rem = 0; } } return atEnd ? out : out.reverse(); };
  let sp = cut(pts, t2.back, true); if (t1) sp = cut(sp, t1.back, false);
  const g = (s) => op === 1 ? s : '<g opacity="' + op + '">' + s + '</g>';
  const shaft = o.arrowLine || o.line || ARROW_DEFAULTS.line || 'plain';
  return g(drawLine(shaft, { pts: shaft === 'plain' ? sp : resample(sp, 8 * k).concat([sp[sp.length - 1]]), color, ink: P && P.ink, width: w, t: o.t || 0, seed, uid, opts: { ...(o.lineOpts || {}), overshootEnd: 0, ...(both ? { overshootStart: 0 } : {}) } }) + t2.svg + (t1 ? t1.svg : ''));
}
