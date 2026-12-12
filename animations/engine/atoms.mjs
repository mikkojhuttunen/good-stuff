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

// chainRow: a row of atoms joined by coil springs, in the course look.
//   pts, rest: displaced and rest centres [[x, y], ...]; bases: colour per atom (or one colour); radii: radius per atom (or one number)
//   left, right: where the chain ends: { x, y, kind } with kind 'wall' (fixed wall + spring), 'open' (spring running out to a faded stub, an unbounded chain)
//     or 'free' (nothing: the last atom has no spring on that side)
//   guides: 'vertical' draws dotted lines from rest to displaced positions (transverse motion)
// Call ballDefs([...colours]) once in the picture first. P.ink colours springs and walls. k scales the line widths.
export function chainRow(P, { pts, rest, bases, radii, left, right, guides = '', k = 1, loops = 4, amp = 8, ghosts = true }) {
  const N = pts.length, B = (i) => (Array.isArray(bases) ? bases[i] : bases), R = (i) => (Array.isArray(radii) ? radii[i] : radii);
  let s = '';
  const wall = (e) => '<path d="M' + r1(e.x) + ' ' + r1(e.y - 50 * k) + ' V' + r1(e.y + 50 * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>';
  const ends = [left && left.kind !== 'free' ? left : null, right && right.kind !== 'free' ? right : null];
  for (const e of ends) if (e && e.kind === 'wall') s += wall(e);
  if (ghosts) for (let i = 0; i < N; i++) s += ghost(rest[i][0], rest[i][1], R(i), B(i));
  if (guides === 'vertical') for (let i = 0; i < N; i++) s += '<path d="M' + r1(rest[i][0]) + ' ' + r1(rest[i][1]) + ' V' + r1(pts[i][1]) + '" stroke="' + P.ink + '" stroke-opacity=".4" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(5 * k) + '" stroke-linecap="round"/>';
  const seg = N > 1 ? Math.max(1, Math.hypot(rest[1][0] - rest[0][0], rest[1][1] - rest[0][1]) - R(0) - R(1)) / loops : 12 * k;   // loop length from the rest spacing, so stretched springs get more turns
  const opts = { loops, amp: amp * k, pre: 3 * k, post: 3 * k, width: 1.8 * k, color: P.ink };
  const spring = (a, b, ra, rb, op) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    return coil(a[0] + ux * ra, a[1] + uy * ra, b[0] - ux * rb, b[1] - uy * rb, { ...opts, loops: Math.max(2, Math.round((L - ra - rb) / seg)), op }); };
  for (let i = 0; i < N - 1; i++) s += spring(pts[i], pts[i + 1], R(i), R(i + 1), 0.8);
  if (ends[0]) s += spring([ends[0].x, ends[0].y], pts[0], 0, R(0), ends[0].kind === 'open' ? 0.35 : 0.8);
  if (ends[1]) s += spring(pts[N - 1], [ends[1].x, ends[1].y], R(N - 1), 0, ends[1].kind === 'open' ? 0.35 : 0.8);
  for (let i = 0; i < N; i++) s += ball(pts[i][0], pts[i][1], R(i), B(i));
  return s;
}
