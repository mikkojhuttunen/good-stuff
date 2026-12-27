// Drawing shared by the clips of magnetism: compasses in a field, field lines with arrowheads, a turning loop seen along its axis. Page units.
import { compass, currentWire } from '../../engine/magnets.mjs';
import { poly, r1 } from '../../engine/core.mjs';
import { contour } from '../../engine/board.mjs';
import { compassAngle, flux, wiresB } from '../../engine/physics/magnetism.mjs';
import { mix } from '../../engine/atoms.mjs';

export const needle = ({ P, o, k, add }, x, y, B, r = 30) => add(compass(P, o, { x: x * k, y: y * k, k, r, turn: compassAngle(B) }));
export const wire = ({ P, o, k, add }, x, y, dir, r = 30) => add(currentWire(P, o, { x: x * k, y: y * k, k, r, dir }));
export const head = ({ k }, x, y, B, color, s = 15) => { const a = Math.atan2(-B[1], B[0]), w = g => [(x - s * Math.cos(a + g)) * k, (y - s * Math.sin(a + g)) * k]; return '<path d="' + poly([w(0.5), [(x + 0.4 * s * Math.cos(a)) * k, (y + 0.4 * s * Math.sin(a)) * k], w(-0.5)]) + 'Z" fill="' + color + '"/>'; };
// Field lines of straight wires as curves of constant flux. lim in the units of the wires, at: page place of (0, 0), scale: page units for one unit.
export function wireLines({ P, k, add }, wires, { lim, at, scale, levels, color = P.accent, op = 0.8, n = 90, mark = 0 }) {
  const px = ([x, y]) => [(at[0] + x * scale) * k, (at[1] - y * scale) * k]; let d = '', heads = '';
  for (const L of levels) { const had = heads; const seg = contour((x, y) => flux(wires, [x, y]), lim, L, n); d += seg.map(([a, b]) => 'M' + px(a).map(r1).join(' ') + 'L' + px(b).map(r1).join(' ')).join(''); for (const w of wires) { const top = seg.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]).filter(q => q[1] > mark && Math.abs(q[0] - w.x) < ((lim[1] - lim[0]) / n) * 1.1).sort((a, b) => a[1] - b[1])[0]; if (top) heads += head({ k }, at[0] + top[0] * scale, at[1] - top[1] * scale, wiresB(wires, top), color); } if (heads === had) for (const w of wires) { const q = seg.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]).filter(c => c[1] > 0 && c[1] < lim[3] * 0.75).sort((c, d) => Math.abs(c[0] - w.x) - Math.abs(d[0] - w.x))[0]; if (q) heads += head({ k }, at[0] + q[0] * scale, at[1] - q[1] * scale, wiresB(wires, q), color); } }
  add('<g opacity="' + op + '"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + r1(3.5 * k) + '" stroke-linecap="round"/>' + heads + '</g>');
}
// Commutator: a ring in two halves that turn with the loop, and two brushes that stay.
export function commutator({ P, k, add }, x, y, a, r = 40) { const at = t => r1((x + r * Math.cos(t)) * k) + ' ' + r1((y - r * Math.sin(t)) * k), g = 0.2, half = (t, c) => '<path d="M' + at(a + t - Math.PI / 2 + g) + 'A' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 0 ' + at(a + t + Math.PI / 2 - g) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(20 * k) + '"/><path d="M' + at(a + t - Math.PI / 2 + g + 0.03) + 'A' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 0 ' + at(a + t + Math.PI / 2 - g - 0.03) + '" fill="none" stroke="' + c + '" stroke-width="' + r1(13 * k) + '"/>'; add(half(0, mix(P.ink, P.ground, 0.75)) + half(Math.PI, mix(P.ink, P.ground, 0.12))); for (const s of [1, -1]) add('<rect x="' + r1((x + s * (r + 28) - 16) * k) + '" y="' + r1((y - 15) * k) + '" width="' + r1(32 * k) + '" height="' + r1(30 * k) + '" fill="' + mix(P.ink, P.ground, 0.55) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); }
