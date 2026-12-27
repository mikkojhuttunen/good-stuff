// galaxies: a galaxy seen from above or tilted, its halo, a cluster and simple pictures of the other evidence. Pure drawing; numbers come from physics/galaxies.mjs.
//   galaxy(P, { x, y, scale, k, speed, t, tilt, stars, gas, a, edge, dots, seed })   dots of stars and rings of gas, each on its own circle with speed(r) km/s at time t (million years)
//       scale: px per kpc; a: scale length of the stars, edge: outer edge of the gas (kpc); tilt: 1 from above ... 0 edge-on. No spiral arms: they are a pattern, not a fixed set of stars.
//   haze(P, { x, y, r, k, color, op })              a round cloud, densest in the middle
//   small(P, { x, y, r, k, turn, color })           a small galaxy for clusters
//   arc(P, { x, y, r, from, to, k, color, width })  part of a circle (a lensed image)
import { r1, rng } from './core.mjs';
import { mix } from './atoms.mjs';
import { MYR } from './physics/galaxies.mjs';
export function galaxy(P, { x, y, scale, k = 1, speed, t = 0, tilt = 1, stars = 170, gas = 210, a = 3.6, edge = 48, seed = 'galaxy', op = 1 }) {
  const R = rng(seed), out = [], gold = mix(P.extra, P.ink, 0.85), blue = P.accent, put = (r, g0, star) => { const g = g0 + (speed(r) * t) / (r * MYR), px = (x + r * scale * Math.cos(g)) * k, py = (y - r * scale * tilt * Math.sin(g)) * k; out.push(star ? '<circle cx="' + r1(px) + '" cy="' + r1(py) + '" r="' + r1(4.5 * k) + '" fill="' + gold + '"/>' : '<circle cx="' + r1(px) + '" cy="' + r1(py) + '" r="' + r1(5 * k) + '" fill="none" stroke="' + blue + '" stroke-width="' + r1(2 * k) + '" stroke-opacity=".75"/>'); };
  for (let i = 0; i < gas; i++) put(edge * (0.1 + 0.9 * Math.sqrt((i + 0.5) / gas)) * (0.97 + 0.03 * R()), 2 * Math.PI * R(), false);
  for (let i = 0; i < stars; i++) { let r; do r = -a * Math.log((1 - R()) * (1 - R())); while (r > 4.2 * a || r < 0.8); put(r, 2 * Math.PI * R(), true); }
  return '<g opacity="' + op + '">' + out.join('') + '<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(11 * k) + '" fill="' + P.extra + '" stroke="' + P.ink + '" stroke-width="' + r1(2 * k) + '"/></g>';
}
export const haze = (P, { x, y, r, k = 1, color = P.ink, op = 0.3, n = 9 }) => Array.from({ length: n }, (_, i) => '<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1((r * (n - i) * k) / n) + '" fill="' + color + '" fill-opacity="' + Math.round((op / n) * 1e3) / 1e3 + '"/>').join('');
export const small = (P, { x, y, r = 16, k = 1, turn = 0, color = P.extra }) => '<ellipse cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" rx="' + r1(r * k) + '" ry="' + r1(r * 0.45 * k) + '" transform="rotate(' + r1(turn) + ' ' + r1(x * k) + ' ' + r1(y * k) + ')" fill="' + color + '" stroke="' + P.ink + '" stroke-width="' + r1(2 * k) + '"/>';
export const arc = (P, { x, y, r, from, to, k = 1, color = P.accent, width = 8 }) => '<path d="' + Array.from({ length: 25 }, (_, i) => { const g = from + ((to - from) * i) / 24; return (i ? 'L' : 'M') + r1((x + r * Math.cos(g)) * k) + ' ' + r1((y - r * Math.sin(g)) * k); }).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round"/>';
