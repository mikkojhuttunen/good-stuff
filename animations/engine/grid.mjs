// grid: pictures for power plants on a grid. Pure drawing; numbers come from physics/grid.mjs. Page units.
//   turbine(P, { x, y, h, k, angle, color })        wind turbine, foot at (x, y), hub height h; angle of the blades in radians
//   plant(P, { x, y, k, z })                        nuclear unit: dome, chimney and hall, foot in the middle at (x, y)
//   pylon(P, { x, y, h, k })                        transmission tower
//   wheel(P, { x, y, r, k, angle, color, heavy })   rotating mass; heavy 0..1: thickness of the rim
//   hand(P, { x, y, r, angle, k, color, o })        phasor: arrow of length r, angle from the x axis against the clock
//   spring(P, a, b, { k, color, turns })            zigzag between two points
//   box(P, { x, y, w, h, k, color })                block of a diagram, centre at (x, y)
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
import { vector } from './vectors.mjs';
const p = (x, y, k) => r1(x * k) + ' ' + r1(y * k), stroke = (P, w, k) => ' stroke="' + P.ink + '" stroke-width="' + r1(w * k) + '" stroke-linejoin="round" stroke-linecap="round"';
export function turbine(P, { x, y, h = 300, k = 1, angle = 0, color = P.accent }) {
  const w = h / 34, L = h * 0.5, X = x, Y = y - h, b = [0, 1, 2].map(i => { const a = angle + (i * 2 * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), q = (u, v) => p(X + u * c - v * s, Y - u * s - v * c, k); return '<path d="M' + q(0, -w * 0.5) + 'L' + q(L * 0.25, -w * 0.9) + 'L' + q(L, 0) + 'L' + q(L * 0.2, w * 0.6) + 'Z" fill="' + color + '"' + stroke(P, h / 130, k) + '/>'; }).join('');
  return '<path d="M' + p(x - w, y, k) + 'L' + p(x - w * 0.45, Y, k) + 'L' + p(x + w * 0.45, Y, k) + 'L' + p(x + w, y, k) + 'Z" fill="' + mix(P.ink, P.ground, 0.15) + '"' + stroke(P, h / 110, k) + '/>' + b + '<circle cx="' + r1(X * k) + '" cy="' + r1(Y * k) + '" r="' + r1(w * 1.1 * k) + '" fill="' + P.ink + '"/>';
}
export function plant(P, { x, y, k = 1, z = 1 }) {
  const q = (u, v) => p(x + u * z, y + v * z, k), f = mix(P.ink, P.ground, 0.14), s = stroke(P, 4 * z, k);
  return '<path d="M' + q(-150, 0) + 'L' + q(-150, -95) + 'A' + r1(62 * z * k) + ' ' + r1(62 * z * k) + ' 0 0 1 ' + q(-26, -95) + 'L' + q(-26, 0) + 'Z" fill="' + mix(P.extra, P.ground, 0.35) + '"' + s + '/><path d="M' + q(-26, 0) + 'L' + q(-26, -80) + 'L' + q(150, -80) + 'L' + q(150, 0) + 'Z" fill="' + f + '"' + s + '/><path d="M' + q(-8, -80) + 'L' + q(-4, -190) + 'L' + q(12, -190) + 'L' + q(16, -80) + 'Z" fill="' + f + '"' + s + '/>';
}
export function pylon(P, { x, y, h = 200, k = 1 }) { const w = h * 0.18, a = h * 0.32; return '<path d="M' + p(x - w, y, k) + 'L' + p(x, y - h, k) + 'L' + p(x + w, y, k) + 'M' + p(x - a, y - h * 0.62, k) + 'H' + r1((x + a) * k) + 'M' + p(x - a * 0.7, y - h * 0.82, k) + 'H' + r1((x + a * 0.7) * k) + 'M' + p(x - w * 0.8, y - h * 0.2, k) + 'L' + p(x + w * 0.45, y - h * 0.55, k) + 'M' + p(x + w * 0.8, y - h * 0.2, k) + 'L' + p(x - w * 0.45, y - h * 0.55, k) + '" fill="none"' + stroke(P, 5, k) + '/>'; }
export function wheel(P, { x, y, r, k = 1, angle = 0, color = P.accent, heavy = 0.5 }) {
  const w = r * (0.12 + 0.4 * heavy), R = r - w / 2; let s = ''; for (let i = 0; i < 6; i++) { const a = angle + (i * Math.PI) / 3; s += 'M' + p(x, y, k) + 'L' + p(x + R * Math.cos(a), y - R * Math.sin(a), k); } const m = [x + R * Math.cos(angle), y - R * Math.sin(angle)];
  return '<path d="' + s + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(5 * k) + '"/><circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(R * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1((w + 6) * k) + '"/><circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(R * k) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(w * k) + '"/><circle cx="' + r1(m[0] * k) + '" cy="' + r1(m[1] * k) + '" r="' + r1(Math.max(6, w * 0.3) * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/><circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(12 * k) + '" fill="' + P.ink + '"/>';
}
export const hand = (P, { x, y, r, angle, k = 1, color = P.main, o = null, width = 9 }) => vector(x * k, y * k, (x + r * Math.cos(angle)) * k, (y - r * Math.sin(angle)) * k, { color, k, width, o });
export function spring(P, a, b, { k = 1, color = P.ink, turns = 9, amp = 14 } = {}) { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d) || 1, n = [-d[1] / L, d[0] / L], q = [a]; amp = Math.min(amp, L / 6); for (let i = 0; i < turns * 2; i++) { const u = 0.1 + (0.8 * (i + 0.5)) / (turns * 2), s = i % 2 ? amp : -amp; q.push([a[0] + d[0] * u + n[0] * s, a[1] + d[1] * u + n[1] * s]); } q.push(b); return '<path d="' + q.map((v, i) => (i ? 'L' : 'M') + p(v[0], v[1], k)).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + r1(5 * k) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
export const box = (P, { x, y, w, h, k = 1, color = P.ground }) => '<rect x="' + r1((x - w / 2) * k) + '" y="' + r1((y - h / 2) * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" rx="' + r1(10 * k) + '" fill="' + color + '"' + stroke(P, 4, k) + '/>';
