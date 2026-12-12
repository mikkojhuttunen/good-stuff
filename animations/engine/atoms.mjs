// atoms: the atom and spring look of the FYS-310 solid-state course, in SVG.
// Course (TikZ, FYS-310_SSP_booklet/Tikz_preamble/KOF_tikz_styles.tex and Custom_tikz_style2.tex):
//   atom  = circle, shade, ball color=red!60   (second species: blue!60), a sphere-like shading
//   spring = thin line with decoration={coil, amplitude=5pt, segment length=8pt}, straight ends
//   rest positions are drawn as the same atom, faded, joined by dotted lines; displacements get short arrows
// ball(...) draws the shaded sphere; coil(...) a coiled spring between two points; ghost(...) a faded rest position.
// Colours: pass base colours (any #rrggbb). red!60 means 60 % colour and 40 % white; the rim is darkened like TikZ ball color.
import { r1 } from './core.mjs';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v * t + B[i] * (1 - t)).toString(16).padStart(2, '0')).join(''); };
export const ATOM_RED = '#FF0000', ATOM_BLUE = '#0000FF';

const gradId = (base) => 'ball' + base.slice(1).toLowerCase();
// Gradient definitions: put ballDefs([colours]) once in the picture, before any ball() of those colours.
export function ballDefs(bases) {
  return '<defs>' + bases.map((base) => { const body = mix(base, '#FFFFFF', 0.6);
    return '<radialGradient id="' + gradId(base) + '" cx="35%" cy="32%" r="75%" fx="30%" fy="28%"><stop offset="0" stop-color="' + mix(body, '#FFFFFF', 0.35) + '"/><stop offset=".45" stop-color="' + body + '"/><stop offset="1" stop-color="' + mix(base, '#000000', 0.55) + '"/></radialGradient>'; }).join('') + '</defs>';
}
// Shaded sphere: highlight up and left, body colour = base!60, rim = base darkened.
export function ball(x, y, r, base = ATOM_RED, op = 1) {
  return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="url(#' + gradId(base) + ')" fill-opacity="' + op + '" stroke="none"/>';
}
// Faded atom at a rest position.
export const ghost = (x, y, r, base = ATOM_RED) => ball(x, y, r, base, 0.28);

// Coil spring from (x1,y1) to (x2,y2): straight ends (pre, post), loops in the middle, thin line.
// loops = number of turns, amp = coil half width, pre/post = straight lengths. Loop shape x = s - 1.3 sin(phi) gives the looped look of TikZ coil.
export function coil(x1, y1, x2, y2, { loops = 5, amp = 9, pre = 8, post = 6, width = 1.8, color = '#1F2933', op = 0.8 } = {}) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, mid = Math.max(L - pre - post, 1e-6), pts = [];
  const steps = loops * 16, c = 1.15 * mid / (loops * 2 * Math.PI);
  for (let i = 0; i <= steps; i++) {
    const phi = (2 * Math.PI * loops * i) / steps, s = pre + (mid * i) / steps - c * Math.sin(phi), a = -amp * Math.cos(phi) + amp;   // start and end on the axis
    pts.push([x1 + ux * s + nx * (a - amp), y1 + uy * s + ny * (a - amp)]);
  }
  const all = [[x1, y1], ...pts, [x2, y2]];
  return '<path d="' + all.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + '" fill="none" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(width) + '" stroke-linecap="round" stroke-linejoin="round"/>';
}
