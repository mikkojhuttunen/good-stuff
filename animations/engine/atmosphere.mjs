// atmosphere: ground, a layer of air, radiation arrows and small molecules. The physics is in physics/climate.mjs; this module only draws.
//   ground(P, { x, y, w, h, k, ice, color })                     curved ground, ice 0..1 covers it from the edges
//   airLayer(P, { x, y, w, h, k, op })                        a band of air that takes infrared
//   beam(P, { x, y1, y2, x2, value, k, color, wavy, op })     radiation arrow from (x, y1) to (x2, y2); its width follows value (0.16 px per W/m^2); wavy: infrared, with dashes along the middle
//   molecule(P, { kind, x, y, k, bend, stretch })             'CO2' (bend: page units the carbon rises) or 'N2' (stretch: page units each atom moves out)
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
export function ground(P, { x, y, w, h = 70, k = 1, ice = 0, color = null }) {
  const p = (a, b) => r1(a * k) + ' ' + r1(b * k), shape = 'M' + p(x, y + h) + 'Q' + p(x + w / 2, y - h) + ' ' + p(x + w, y + h) + 'Z', id = 'ice' + Math.round(ice * 1000) + '-' + Math.round(x);
  return '<path d="' + shape + '" fill="' + (color || mix('#5B8C5A', P.ground, 0.85)) + '"/>' + (ice > 0.01 ? '<clipPath id="' + id + '"><path d="' + shape + '"/></clipPath><g clip-path="url(#' + id + ')">' + [0, 1].map(s => '<rect x="' + r1((s ? x + w - (w / 2) * ice : x) * k) + '" y="' + r1((y - h) * k) + '" width="' + r1((w / 2) * ice * k) + '" height="' + r1(2 * h * k) + '" fill="' + mix(P.accent, '#FFFFFF', 0.14) + '"/>').join('') + '</g>' : '') + '<path d="' + shape + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>';
}
export const airLayer = (P, { x, y, w, h, k = 1, op = 0.5 }) => '<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" rx="' + r1((h / 2) * k) + '" fill="' + P.accent + '" fill-opacity="' + Math.round(op * 45) / 100 + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"' + (op < 0.02 ? ' stroke-dasharray="' + r1(4 * k) + ' ' + r1(14 * k) + '"' : '') + '/>';
export function beam(P, { x, y1, y2, x2 = x, value, k = 1, color, wavy = false, op = 1, scale = 0.16 }) {
  const w = Math.max(3, value * scale), L = Math.hypot(x2 - x, y2 - y1), head = Math.min(L * 0.5, 16 + 0.7 * w), a = (Math.atan2(y2 - y1, x2 - x) * 180) / Math.PI, q = v => r1(v * k), body = L - head, h = w / 2 + 11; if (L < 4 || value < 1) return '';
  return '<g opacity="' + op + '" transform="translate(' + q(x) + ' ' + q(y1) + ') rotate(' + r1(a) + ')"><path d="M0 ' + q(-w / 2) + 'H' + q(body) + 'V' + q(-h) + 'L' + q(L) + ' 0L' + q(body) + ' ' + q(h) + 'V' + q(w / 2) + 'H0Z" fill="' + color + '" fill-opacity=".8" stroke="' + P.ink + '" stroke-width="' + q(2.5) + '" stroke-linejoin="round"/>' + (wavy ? '<path d="M' + q(12) + ' 0H' + q(body) + '" stroke="' + P.ground + '" stroke-width="' + q(4) + '" stroke-dasharray="' + q(14) + ' ' + q(12) + '"/>' : '') + '</g>';
}
export function molecule(P, { kind, x, y, k = 1, bend = 0, stretch = 0 }) {
  const at = (u, v, r, f, s) => '<circle cx="' + r1(u * k) + '" cy="' + r1(v * k) + '" r="' + r1(r * k) + '" fill="' + f + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>', bond = (a, b) => [-9, 9].map(d => '<path d="M' + r1(a[0] * k) + ' ' + r1((a[1] + d) * k) + 'L' + r1(b[0] * k) + ' ' + r1((b[1] + d) * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(6 * k) + '"/>').join('');
  if (kind === 'CO2') { const c = [x, y - bend * (32 / 44)], o = s => [x + s * 170, y + bend * (6 / 22)]; return bond(o(-1), c) + bond(c, o(1)) + at(...o(-1), 50, mix(P.main, P.ground, 0.75)) + at(...o(1), 50, mix(P.main, P.ground, 0.75)) + at(...c, 44, mix(P.ink, P.ground, 0.45)); }
  const n = s => [x + s * (80 + stretch), y]; return bond(n(-1), n(1)) + at(...n(-1), 48, mix(P.accent, P.ground, 0.6)) + at(...n(1), 48, mix(P.accent, P.ground, 0.6));
}
