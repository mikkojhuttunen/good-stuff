// vectors: the course arrow and guide-line styles of the FYS-310 and FYS-240 TikZ preambles, in SVG.
// Course (Course-materials FYS-310_SSP_booklet/Tikz_preamble/KOF_tikz_styles.tex and Custom_tikz_style2.tex):
//   vector/.style = {thick, ->, shorten >=3.5pt, shorten <=3.5pt, >=stealth}   a thick line with a stealth head
//   atom connector/.style = {dotted, thin, ...}                                  dotted guide lines (also in atoms.mjs chainRow)
// vector(...) draws the first (pass the scene options as `o` to let `arrowTip` / `line` restyle it, see arrows.mjs), guide(...) the second. Colour is passed in (a palette role or a species colour); k scales to the frame.
import { r1 } from './core.mjs';
import { arrow, arrowRestyled } from './arrows.mjs';

// Stealth arrow from (x1, y1) to (x2, y2). Nothing is drawn for a vector shorter than 8 px (a speed that is zero, at the top of a throw).
// shorten: gap in px (before scaling) left at each end, like TikZ `shorten`.
export function vector(x1, y1, x2, y2, { color = '#1F2933', k = 1, width = 4, op = 1, shorten = 0, o = null, tip, bend, both, seed } = {}) {
  if (o && (arrowRestyled(o) || tip || bend || both)) return arrow(o, null, x1, y1, x2, y2, { color, k, width, op, shorten, tip, bend, both, seed: seed || 'v' + Math.round(x1) + ':' + Math.round(y1) });   // look switch: hand-drawn tips and shafts (arrows.mjs)
  const L0 = Math.hypot(x2 - x1, y2 - y1); if (L0 < 8 * k) return '';
  const ux = (x2 - x1) / L0, uy = (y2 - y1) / L0, sh = shorten * k;
  [x1, y1, x2, y2] = [x1 + ux * sh, y1 + uy * sh, x2 - ux * sh, y2 - uy * sh];
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4 * k) return '';
  const hl = Math.min(24 * k, L * 0.6), hw = 8.5 * k, nx = -uy, ny = ux, bx = x2 - ux * hl, by = y2 - uy * hl, notch = 0.28;   // stealth: the back of the head is cut in
  const head = [[x2, y2], [bx + nx * hw, by + ny * hw], [x2 - ux * hl * (1 - notch), y2 - uy * hl * (1 - notch)], [bx - nx * hw, by - ny * hw]];
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(head[2][0]) + ' ' + r1(head[2][1]) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round" fill="none"/>' +
    '<path d="M' + head.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z" fill="' + color + '" fill-opacity="' + op + '"/>';
}

// Dotted guide line between two points (level lines, launch directions, connectors).
export function guide(x1, y1, x2, y2, { color = '#1F2933', k = 1, op = 0.4, width = 2 } = {}) {
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(width * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(5 * k) + '" stroke-linecap="round" fill="none"/>';
}
