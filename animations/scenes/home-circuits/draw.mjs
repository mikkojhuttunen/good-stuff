// Drawing for home-circuits: devices, an extension cord, a fuse box, answers to choose from. Page units; content stays left of x = 1440, the rest is for the character.
import { r1 } from '../../engine/core.mjs';
import { mix } from '../../engine/atoms.mjs';
import { say, faded } from '../../engine/pair.mjs';
export const stroke = ({ k, add }, pts, color, w = 6, extra = '') => add('<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * k) + ' ' + r1(p[1] * k)).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>');
export const box = ({ k, add, P }, x, y, w, h, fill, rx = 8, line = 4) => add('<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" rx="' + r1(rx * k) + '" fill="' + fill + '" stroke="' + P.ink + '" stroke-width="' + r1(line * k) + '"/>');
export const disc = ({ k, add, P }, x, y, r, fill, line = 4) => add('<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + fill + '" stroke="' + P.ink + '" stroke-width="' + r1(line * k) + '"/>');
export const DASH = k => 'stroke-dasharray="' + r1(15 * k) + ' ' + r1(12 * k) + '"';
export const soft = (P, c, t = 0.45) => mix(c, P.ground, t);
export const choices = (e, share, list, x = 420, y = 700) => faded(e, share, () => list.forEach((s, i) => { say(e, x, y + 64 * i, 'ABC'[i], 44, e.P.main, 'start'); say(e, x + 56, y + 64 * i, s, 36, e.P.ink, 'start'); }));
// Devices standing on (x, y): middle of the bottom.
const poly = ({ k, add, P }, pts, fill) => add('<path d="M' + pts.map(p => r1(p[0] * k) + ' ' + r1(p[1] * k)).join('L') + 'Z" fill="' + fill + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
export const DEVICE = {
  kettle(e, x, y, on) { const { P } = e; stroke(e, [[x + 42, y - 98], [x + 78, y - 92], [x + 74, y - 34], [x + 50, y - 26]], P.ink, 13); poly(e, [[x - 52, y], [x - 40, y - 108], [x + 40, y - 108], [x + 52, y]], soft(P, P.accent, 0.4)); poly(e, [[x - 46, y - 62], [x - 74, y - 96], [x - 42, y - 92]], soft(P, P.accent, 0.4)); disc(e, x, y - 118, 8, P.ink, 0); if (on) for (const d of [-88, -70, -52]) stroke(e, [[x + d, y - 112], [x + d - 8, y - 128], [x + d + 6, y - 142]], P.ink, 3.5, 'stroke-opacity=".5"'); },
  toaster(e, x, y, on) { const { P } = e; box(e, x - 38, y - 118, 76, 60, soft(P, P.extra, 0.6), 12); box(e, x - 64, y - 84, 128, 84, soft(P, P.ink, 0.25), 14); if (on) for (const d of [-22, 0, 22]) stroke(e, [[x + d, y - 60], [x + d, y - 24]], P.main, 5); stroke(e, [[x + 64, y - 58], [x + 78, y - 58]], P.ink, 8); },
  heater(e, x, y, on) { const { P } = e; for (const d of [-54, -18, 18, 54]) box(e, x + d - 15, y - 124, 30, 112, on ? soft(P, P.main, 0.45) : soft(P, P.ink, 0.12), 12); stroke(e, [[x - 66, y - 4], [x - 46, y - 12]], P.ink, 6); stroke(e, [[x + 66, y - 4], [x + 46, y - 12]], P.ink, 6); },
  washer(e, x, y, on, turn = 0) { const { P } = e; box(e, x - 85, y - 200, 170, 200, soft(P, P.ink, 0.08), 10); disc(e, x, y - 88, 58, soft(P, P.accent, 0.3)); for (let i = 0; i < 3; i++) { const a = turn + (i * 2 * Math.PI) / 3; stroke(e, [[x + 18 * Math.cos(a), y - 88 + 18 * Math.sin(a)], [x + 42 * Math.cos(a), y - 88 + 42 * Math.sin(a)]], P.ink, 6); } disc(e, x - 58, y - 174, 9, on ? P.main : P.ground, 3); stroke(e, [[x - 20, y - 174], [x + 62, y - 174]], P.ink, 4); },
};
// Clock that runs and pauses: [from, to, start value, end value] pieces.
export const clock = (s, list) => { let v = list[0][2]; for (const [a, b, p, q] of list) if (s >= a) v = p + (q - p) * Math.min(1, (s - a) / (b - a)); return v; };
