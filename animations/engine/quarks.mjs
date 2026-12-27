// quarks: quarks with their letters, the bag of a proton or a neutron, the field between them. Page units; e is the frame of a scene-kit clip.
//   quark(e, { x, y, r, kind, op })      kind 'u' (red), 'd' (blue), 'anti_u', 'anti_d' (light, with a bar over the letter)
//   hadron(e, { x, y, R, list, r, turn, op })   three quarks (or the given list) joined by the field, in a round bag;  spots(n, R, turn): places of the quarks
//   field(e, a, b, { waves, color, width })      wavy line from a to b
import { say } from './pair.mjs';
import { mix } from './atoms.mjs';
const r1 = v => Math.round(v * 10) / 10;
export function quark(e, { x, y, r = 34, kind = 'u', op = 1 }) {
  const { P, k, add } = e, anti = kind.startsWith('anti'), q = kind.at(-1), c = q === 'u' ? P.main : P.accent; add('<g opacity="' + r1(op * 10) / 10 + '"><circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + (anti ? mix(c, P.ground, 0.2) : c) + '" stroke="' + (anti ? c : P.ink) + '" stroke-width="' + r1(3.5 * k) + '"/>'); say(e, x, y + r * (q === 'u' ? 0.4 : 0.36), q, r * 1.2, anti ? c : P.ground);
  if (anti) add('<path d="M' + r1((x - r * 0.3) * k) + ' ' + r1((y - r * 0.52) * k) + 'h' + r1(r * 0.6 * k) + '" stroke="' + c + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>'); add('</g>');
}
export const spots = (n, R, turn = 0) => (n === 1 ? [[0, 0]] : Array.from({ length: n }, (_, i) => { const a = turn - Math.PI / 2 + (i * 2 * Math.PI) / n; return [0.5 * R * Math.cos(a), 0.5 * R * Math.sin(a)]; }));
export function field(e, a, b, { waves = 5, color = null, width = 5, amp = 7 } = {}) { const { P, k, add } = e, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = 60; add('<path d="M' + Array.from({ length: n + 1 }, (_, i) => { const s = (L * i) / n, w = amp * Math.sin((2 * Math.PI * waves * i) / n); return r1((a[0] + u[0] * s - u[1] * w) * k) + ' ' + r1((a[1] + u[1] * s + u[0] * w) * k); }).join('L') + '" fill="none" stroke="' + (color || P.extra) + '" stroke-width="' + r1(width * k) + '" stroke-linejoin="round"/>'); }
export function hadron(e, { x, y, R = 150, list = ['u', 'u', 'd'], r = 38, turn = 0, field: on = true }) {
  const { P, k, add } = e, p = spots(3, R, turn).map(q => [x + q[0], y + q[1]]); add('<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(R * k) + '" fill="' + mix(P.extra, P.ground, 0.12) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'); if (on && list.length === 3) [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => field(e, p[i], p[j], { waves: 4 }));
  list.forEach((q, i) => quark(e, { x: p[i][0], y: p[i][1], r, kind: q })); return p;
}
