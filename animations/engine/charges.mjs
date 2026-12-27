// charges: charged balls, plates and force arrows. The physics is in physics/electrostatics.mjs; this module only draws.
// Same rules as circuit.mjs and magnets.mjs. Plus is red with a + sign, minus is blue with a − sign, so the sign never depends on colour alone.
//   charge(P, o, { x, y, k, sign, r, label })     ball with its sign; sign 0: grey, no sign
//   plate(P, o, { x, y, k, length, sign, vertical, marks })   charged plate seen from the side
//   force(P, o, { x, y, dx, dy, k })             force arrow from the ball's centre, starting at its edge
// Field lines are drawn with fieldLines of magnets.mjs.
import { r1, anchoredLabel } from './core.mjs';
import { mix } from './atoms.mjs';
import { materials } from './circuit.mjs';
import { vector } from './vectors.mjs';

const signs = (x, y, s, plus, col, w) => '<path d="M' + r1(x - s) + ' ' + r1(y) + 'H' + r1(x + s) + (plus ? 'M' + r1(x) + ' ' + r1(y - s) + 'V' + r1(y + s) : '') + '" stroke="' + col + '" stroke-width="' + r1(w) + '" stroke-linecap="round" fill="none"/>';
export function charge(P, o, { x, y, k = 1, sign = 1, r = 30, label = '', below = true }) {
  const M = materials(P, o.materials), col = sign > 0 ? M.plus : sign < 0 ? M.minus : M.metal;
  return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r * k) + '" fill="' + col + '" stroke="' + M.line + '" stroke-width="' + r1(3 * k) + '"/>' + (sign ? signs(x, y, r * 0.5 * k, sign > 0, '#FFFFFF', Math.max(3, r * 0.17) * k) : '') + (label ? anchoredLabel(P, o, x, y + (below ? r + 40 : -r - 18) * k, label, (30 * k * 1920) / o.width, P.ink, 'middle') : '');
}
export function plate(P, o, { x, y, k = 1, length = 400, thick = 26, sign = 1, vertical = true, marks = 7 }) {
  const M = materials(P, o.materials), col = sign > 0 ? M.plus : sign < 0 ? M.minus : M.metal, w = (vertical ? thick : length) * k, h = (vertical ? length : thick) * k; let out = '<rect x="' + r1(x - w / 2) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(4 * k) + '" fill="' + mix(col, '#FFFFFF', 0.85) + '" stroke="' + M.line + '" stroke-width="' + r1(3 * k) + '"/>';
  for (let i = 0; i < marks && sign; i++) { const u = ((i + 0.5) / marks - 0.5) * length * k; out += signs(vertical ? x : x + u, vertical ? y + u : y, 7.5 * k, sign > 0, '#FFFFFF', 3 * k); } return out;
}
export const force = (P, o, { x, y, dx, dy, k = 1, r = 30, color, width = 9 }) => { const l = Math.hypot(dx, dy); if (l < 3 * k) return ''; const u = [dx / l, dy / l]; return vector(x + u[0] * r * k, y + u[1] * r * k, x + u[0] * r * k + dx, y + u[1] * r * k + dy, { color: color || P.extra, k, width, o }); };
