// oscillators: a weight hanging from a spring, a cart on a track with a spring, and a pendulum. Page units (1920 x 1080), k scales to the frame.
//   hang(P, { x, ceiling, y, w, h })            y: centre of the weight
//   cart(P, { wall, x, track, w, h, stiff })    x: centre of the cart; track: y of the track; stiff: thicker spring
//   bob(P, { x, y, L, angle, r, color })        angle in radians from straight down
import { r1 } from './core.mjs';
import { spring, box } from './grid.mjs';
const n = (v, k) => r1(v * k), line = (P, pts, w, k, op = 1) => '<path d="M' + pts.map(p => n(p[0], k) + ' ' + n(p[1], k)).join('L') + '" fill="none" stroke="' + P.ink + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round"/>';
const hatch = (P, x, y, w, h, k) => { let s = ''; for (let i = 0; i < (w || h); i += 24) s += w ? line(P, [[x + i, y], [x + i + 14, y - 14]], 3, k, 0.6) : line(P, [[x, y + i + 14], [x - 14, y + i]], 3, k, 0.6); return s; };
export const hang = (P, { x, ceiling, y, w = 120, h = 80, k = 1, color = P.accent }) => hatch(P, x - 96, ceiling, 192, 0, k) + line(P, [[x - 100, ceiling], [x + 100, ceiling]], 6, k) + spring(P, [x, ceiling], [x, y - h / 2], { k, turns: 11, amp: 24 }) + box(P, { x, y, w, h, k, color });
export function cart(P, { wall, x, track, w = 130, h = 74, k = 1, end = 960, stiff = false, color = P.accent }) {
  const r = 15, y = track - 2 * r - h / 2 + 6, wheel = c => '<circle cx="' + n(c, k) + '" cy="' + n(track - r, k) + '" r="' + n(r, k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '"/>';
  let sp = spring(P, [wall, y], [x - w / 2, y], { k, turns: stiff ? 14 : 10, amp: 22 }); if (stiff) sp = sp.replace(/stroke-width="[\d.]+"/, 'stroke-width="' + r1(9 * k) + '"');
  return hatch(P, wall, y - 60, 0, 100, k) + line(P, [[wall, y - 64], [wall, track]], 6, k) + line(P, [[wall, track], [end, track]], 4, k) + sp + box(P, { x, y, w, h, k, color }) + wheel(x - w * 0.3) + wheel(x + w * 0.3);
}
export const bobAt = ({ x, y, L, angle }) => [x + L * Math.sin(angle), y + L * Math.cos(angle)];
export const bob = (P, { x, y, L, angle, r = 26, k = 1, color = P.main }) => { const b = bobAt({ x, y, L, angle }); return line(P, [[x, y], b], 4, k) + '<circle cx="' + n(b[0], k) + '" cy="' + n(b[1], k) + '" r="' + n(r, k) + '" fill="' + color + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'; };
