// bodies: solid bodies for mechanics scenes, shaded like the course atoms (atoms.mjs).
// Course atom: TikZ `shade, ball color=red!60`: body colour = base at 60 % over white, a highlight up and left, rim darkened to 55 % black.
// block(...) gives a square block the same shading as a ball; can(...) a hollow cylinder (a ring) seen from the side with a half-full pool.
// Call blockDefs([colours]) once per picture before block(). Colours are any #rrggbb (palette roles or the atom colours).
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';

const gid = base => 'blk' + base.slice(1).toLowerCase();
export function blockDefs(bases) {
  return '<defs>' + bases.map(base => { const body = mix(base, '#FFFFFF', 0.6);
    return '<linearGradient id="' + gid(base) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + mix(body, '#FFFFFF', 0.4) + '"/><stop offset=".5" stop-color="' + body + '"/><stop offset="1" stop-color="' + mix(base, '#000000', 0.7) + '"/></linearGradient>'; }).join('') + '</defs>';
}
// Square block of side `size` px standing on a surface at (x, y) (centre of its underside), turned by `angle` radians (clockwise on screen).
export function block(x, y, size, base, { angle = 0, k = 1 } = {}) {
  const s = size * k;
  return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1((angle * 180) / Math.PI) + ')"><rect x="' + r1(-s / 2) + '" y="' + r1(-s) + '" width="' + r1(s) + '" height="' + r1(s) + '" rx="' + r1(5 * k) + '" fill="url(#' + gid(base) + ')" stroke="' + mix(base, '#000000', 0.55) + '" stroke-width="' + r1(3 * k) + '" stroke-linejoin="round"/></g>';
}

// Unit vectors on screen for a slope of angle theta falling to the right: ex runs down the slope, ey is the slope's normal, pointing up.
// dir(a) is the direction at angle a measured clockwise from the normal (a = 0 up from the surface, a = pi into it).
export function slopeFrame(theta) {
  const ex = [Math.cos(theta), Math.sin(theta)], ey = [Math.sin(theta), -Math.cos(theta)];
  return { ex, ey, dir: a => [Math.sin(a) * ex[0] + Math.cos(a) * ey[0], Math.sin(a) * ex[1] + Math.cos(a) * ey[1]] };
}

// A can seen end-on: the pool is the half disc whose straight edge passes through the axis, on the side of direction `pool`
// (angle from the normal, see slopeFrame); `mark` is the angle of a painted spot on the wall so that the turning shows.
// fill and edge colour the liquid (the optics figures' light-blue lens fill with a darker edge, or any pair).
export function can(P, cx, cy, r, { frame, pool, mark, fill, edge, k = 1 }) {
  const half = Math.PI / 2, pts = Array.from({ length: 41 }, (_, j) => { const d = frame.dir(pool - half + (Math.PI * j) / 40); return [cx + r * d[0], cy + r * d[1]]; });
  const tick = (a, color, w, op) => { const d = frame.dir(a); return '<path d="M' + r1(cx + 0.78 * r * d[0]) + ' ' + r1(cy + 0.78 * r * d[1]) + ' L' + r1(cx + r * d[0]) + ' ' + r1(cy + r * d[1]) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round"/>'; };
  return '<path d="M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z" fill="' + fill + '" fill-opacity=".9" stroke="' + edge + '" stroke-width="' + r1(3 * k) + '" stroke-linejoin="round"/>' +
    '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(6 * k) + '"/>' +
    tick(mark, P.main, 9, 1) + tick(mark + Math.PI, P.ink, 5, 0.6);
}
