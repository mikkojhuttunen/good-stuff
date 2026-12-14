// surfaces: solid surfaces (ground, slopes, posts) in the course style.
// Course (Custom_tikz_style2.tex): interface/.style = {postaction={draw, decorate, thin, decoration={border, angle=-45, amplitude=0.25cm,
// segment length=2mm}}}: a line with short slanted ticks on the solid side. hatched(...) draws that; the line itself can come from
// trace.mjs so the kit's hand-drawn line styles apply. Points are in px (already scaled); k scales widths and tick sizes.
import { r1 } from './core.mjs';

// Short slanted ticks along a polyline, on one side. side = 1: the side to the right of the direction of travel on screen
// (below a line that runs to the right), -1 the other. pitch and len are in px before scaling.
export function hatch(P, pts, { side = 1, k = 1, pitch = 18, len = 16, op = 0.55, width = 2.2 } = {}) {
  const seg = [], cum = [0];
  for (let i = 1; i < pts.length; i++) { seg.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]); cum.push(cum[i - 1] + Math.hypot(...seg[i - 1])); }
  const total = cum[cum.length - 1], d = [];
  for (let s = pitch * k * 0.5; s < total; s += pitch * k) {
    let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const [dx, dy] = seg[i - 1], L = Math.hypot(dx, dy) || 1, f = (s - cum[i - 1]) / L, x = pts[i - 1][0] + dx * f, y = pts[i - 1][1] + dy * f;
    const tx = dx / L, ty = dy / L, nx = -ty * side, ny = tx * side, a = len * k * Math.SQRT1_2;
    d.push('M' + r1(x) + ' ' + r1(y) + 'l' + r1(nx * a - tx * a) + ' ' + r1(ny * a - ty * a));   // 45 degrees backwards, like angle=-45
  }
  return '<path d="' + d.join('') + '" stroke="' + P.ink + '" stroke-opacity="' + op + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round" fill="none"/>';
}

// A straight surface from (x1, y1) to (x2, y2) with its line and ticks on the solid side.
export function surface(P, x1, y1, x2, y2, { k = 1, side = 1, width = 4, op = 0.7, ticks = true, pitch, len } = {}) {
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + P.ink + '" stroke-opacity="' + op + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round" fill="none"/>' +
    (ticks ? hatch(P, [[x1, y1], [x2, y2]], { side, k, pitch, len }) : '');
}

// A short post standing on a surface: base point, unit normal pointing away from the surface (px), height in px.
export function post(P, x, y, nx, ny, h, k = 1) {
  return '<path d="M' + r1(x) + ' ' + r1(y) + ' l' + r1(nx * h) + ' ' + r1(ny * h) + '" stroke="' + P.ink + '" stroke-opacity=".75" stroke-width="' + r1(9 * k) + '" stroke-linecap="round"/>';
}
