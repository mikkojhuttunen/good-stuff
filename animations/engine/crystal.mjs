// crystal: drawing helpers for a cubic unit cell in oblique projection (z towards the back), shared by the scenes that show a cell.
//   const pr = project(F, s, k)  -> pr(x, y, z) gives pixel [px, py]; F = lower-left-front corner in px, s = edge length in px, k = size scale
//   cubeEdges(P, k, pr)          -> SVG of the 12 edges
//   atomsSvg(pr, k, atoms, op)   -> SVG of shaded balls, sorted far to near; atoms = [[x, y, z, 'A' | 'B'], ...] in cell fractions; A is red, B blue (course atoms)
//   bondsSvg(P, k, pr, bonds, op) -> SVG of lines between cell points [[x1, y1, z1, x2, y2, z2], ...]
// Call ballDefs([ATOM_RED, ATOM_BLUE]) once in the picture first.
import { r1 } from './core.mjs';
import { ball, ATOM_RED, ATOM_BLUE } from './atoms.mjs';

export const project = (F, s, k = 1) => (x, y, z) => [F[0] + s * (x + 0.42 * z), F[1] - s * (y + 0.42 * z)];
const CORNER = (n) => [(n >> 2) & 1, (n >> 1) & 1, n & 1];
const EDGES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
export function cubeEdges(P, k, pr) {
  return EDGES.map(([a, b]) => { const A = CORNER(a), B = CORNER(b), p = pr(A[2], A[1], A[0]), q = pr(B[2], B[1], B[0]);   // corner index bits are (z, y, x)
    return '<path d="M' + r1(p[0]) + ' ' + r1(p[1]) + ' L' + r1(q[0]) + ' ' + r1(q[1]) + '" stroke="' + P.ink + '" stroke-opacity=".3" stroke-width="' + r1(2.5 * k) + '"/>'; }).join('');
}
export function atomsSvg(pr, k, atoms, op = 1, radii = { A: 17, B: 12 }) {
  if (op < 0.01) return '';
  return [...atoms].sort((p, q) => q[2] - p[2]).map(([x, y, z, sp]) => { const [px, py] = pr(x, y, z); return ball(px, py, radii[sp] * k * (1 - 0.18 * z), sp === 'A' ? ATOM_RED : ATOM_BLUE, r1(op * 100) / 100); }).join('');
}
export function bondsSvg(P, k, pr, bonds, op = 1) {
  if (op < 0.01) return '';
  return bonds.map(([x1, y1, z1, x2, y2, z2]) => { const p = pr(x1, y1, z1), q = pr(x2, y2, z2); return '<path d="M' + r1(p[0]) + ' ' + r1(p[1]) + ' L' + r1(q[0]) + ' ' + r1(q[1]) + '" stroke="' + P.ink + '" stroke-opacity="' + r1(0.55 * op * 100) / 100 + '" stroke-width="' + r1(3 * k) + '" stroke-linecap="round"/>'; }).join('');
}

// Arrow with a filled head from (x1, y1) to (x2, y2): colour, line width w (times k), opacity op.
export function arrow(x1, y1, x2, y2, color, w, k, op = 1) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return '';
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hl = Math.min(16 * k, L * 0.5), hw = 7 * k;
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2 - ux * hl * 0.6) + ' ' + r1(y2 - uy * hl * 0.6) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" fill="none"/>' +
    '<path d="M' + r1(x2) + ' ' + r1(y2) + ' L' + r1(x2 - ux * hl - uy * hw) + ' ' + r1(y2 - uy * hl + ux * hw) + ' L' + r1(x2 - ux * hl + uy * hw) + ' ' + r1(y2 - uy * hl - ux * hw) + ' Z" fill="' + color + '" fill-opacity="' + op + '"/>';
}

// Atom sites in the conventional cell [x, y, z, 'A' | 'B'] from a basis [{ f, x, y, z }] (fractions of the cell edge): every site in 0..1 on all faces, B for f < 1.
export function cellSites(basis) {
  const seen = new Map();
  for (const { f, x, y, z } of basis) for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
    const q = [x + dx, y + dy, z + dz].map((v) => Math.round(v * 1e6) / 1e6);
    if (q.some((v) => v < -1e-9 || v > 1 + 1e-9)) continue;
    seen.set(q.join() + (f < 1 ? 'B' : 'A'), [...q, f < 1 ? 'B' : 'A']);
  }
  return [...seen.values()];
}
