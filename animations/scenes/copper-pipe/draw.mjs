// Drawing for copper-pipe: a pipe cut open, currents round it as rings, a magnet with the north end up, a clock. Page units.
import { barMagnet } from '../../engine/magnets.mjs';
import { materials } from '../../engine/circuit.mjs';
import { mix } from '../../engine/atoms.mjs';
import { r1 } from '../../engine/core.mjs';
const st = (k, w, c, x = '') => ' stroke="' + c + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" stroke-linejoin="round" ' + x;
// Pipe from y0 to y1 with the middle at x: inner half width r, wall w. Drawn in two parts so that things can fall in between.
export function pipe({ P, o, k, add }, { x, y0, y1, r, w = 14, color = null }) {
  const c = color || materials(P, o.materials).copper, ry = 0.2 * (r + w), R = v => r1(v * k), E = (y, a, s) => 'M' + R(x - a) + ' ' + R(y) + 'A' + R(a) + ' ' + R((ry * a) / (r + w)) + ' 0 0 ' + s + ' ' + R(x + a) + ' ' + R(y);
  add('<path d="' + E(y0, r + w, 1) + 'V' + R(y1) + 'A' + R(r + w) + ' ' + R(ry) + ' 0 0 1 ' + R(x - r - w) + ' ' + R(y1) + 'Z" fill="' + mix(c, P.ground, 0.22) + '"' + st(k, 3, mix(P.ink, P.ground, 0.6)) + '/>');
  for (const v of [-1, 1]) add('<rect x="' + R(v < 0 ? x - r - w : x + r) + '" y="' + R(y0) + '" width="' + R(w) + '" height="' + R(y1 - y0) + '" fill="' + c + '"' + st(k, 3, P.ink) + '/>');
}
// One ring of current, half: 'back' or 'front'. j: -1 to 1, positive = counterclockwise seen from above (the front runs to the right).
export function current({ P, k, add }, { x, y, r, j, half, color = P.main }) {
  if (Math.abs(j) < 0.04) return; const w = 2 + 9 * Math.abs(j), ry = 0.22 * r, front = half === 'front', R = v => r1(v * k); add('<path d="M' + R(x - r) + ' ' + R(y) + 'A' + R(r) + ' ' + R(ry) + ' 0 0 ' + (front ? 0 : 1) + ' ' + R(x + r) + ' ' + R(y) + '" fill="none"' + st(k, w, color, front ? '' : 'stroke-opacity=".45"') + '/>');
  if (front) { const d = Math.sign(j), s = 10 + 12 * Math.abs(j), X = x + d * 6, Y = y + ry; add('<path d="M' + R(X + d * s) + ' ' + R(Y) + 'L' + R(X - d * s * 0.6) + ' ' + R(Y - s * 0.75) + 'L' + R(X - d * s * 0.6) + ' ' + R(Y + s * 0.75) + 'Z" fill="' + color + '" stroke="' + P.ground + '" stroke-width="' + r1(2 * k) + '"/>'); }
}
export const falling = ({ P, o, k, add }, x, y, length, width, letters = true) => add(barMagnet(P, letters ? o : { ...o, text: false }, { x: x * k, y: y * k, k, length, width, turn: 90 }));
export const plug = ({ P, o, k, add }, x, y, length, width) => add('<rect x="' + r1((x - width / 2) * k) + '" y="' + r1((y - length / 2) * k) + '" width="' + r1(width * k) + '" height="' + r1(length * k) + '" rx="' + r1(4 * k) + '" fill="' + mix(P.extra, P.ground, 0.6) + '"' + st(k, 4, P.ink) + '/>');
