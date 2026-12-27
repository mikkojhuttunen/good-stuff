// The overturning of the Atlantic: a current that brings the salt that keeps it going. Two valleys once more.
import { valley, ring } from '../../../engine/landscape.mjs';
import { beam } from '../../../engine/atmosphere.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { currentPotential } from '../../../engine/physics/tipping.mjs';
import { Q0, F0, fresh, current, turned } from '../setup.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2, 4.3, 6.8, 10]; const A = [220, 400], B = [830, 720], LEN = 2 * (B[0] - A[0] + B[1] - A[1]);
const at = d => { const w = B[0] - A[0], h = B[1] - A[1], u = ((d % LEN) + LEN) % LEN; return u < w ? [A[0] + u, A[1]] : u < w + h ? [B[0], A[1] + u - w] : u < 2 * w + h ? [B[0] - (u - w - h), B[1]] : [A[0], B[1] - (u - 2 * w - h)]; };

export function draw(e) {
  const { P, k, T, s, add, fmt } = e, u = Math.max(0, s), F = fresh(u), q = current(u), f = Math.max(0, q) / Q0, R = (x, y, w, h, c, op = 1) => '<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" fill="' + c + '" fill-opacity="' + op + '"/>', W = 440 * f;
  add(R(130, 350, 800, 430, mix(P.accent, P.ground, 0.16)), '<path d="M' + r1(130 * k) + ' ' + r1(350 * k) + 'H' + r1(930 * k) + '" stroke="' + P.accent + '" stroke-width="' + r1(5 * k) + '"/><path d="M' + r1(130 * k) + ' ' + r1(780 * k) + 'H' + r1(930 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '"/>'); say(e, 130, 325, T.south, 32, P.ink, 'start'); say(e, 835, 325, T.north, 32, P.ink, 'end');
  const path = (x1, y1, x2, y2, c) => beam(P, { x: x1, y1, x2, y2, value: Math.max(30, W), k, color: c, scale: 0.08, op: 0.25 + 0.75 * Math.min(1, f * 1.4) }); add(path(230, 400, 790, 400, P.main), path(840, 430, 840, 690, mix(P.main, P.accent, 0.4)), path(800, 725, 250, 725, P.accent));
  for (let i = 0; i < 16; i++) { const d = turned(u) * 190 + (i * LEN) / 16, [x, y] = at(d), up = x <= A[0] + 1 && y > A[1]; add('<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(8 * k) + '" fill="' + P.ground + '" fill-opacity="' + (up ? 0.6 : 1) + '" stroke="' + P.ink + '" stroke-width="' + r1(2.5 * k) + '"/>'); }
  say(e, 510, 470, T.warmSalt, 32, P.main); say(e, 510, 660, T.coldDeep, 32, P.accent); faded(e, seg(s, 1, 1.6) * (1 - seg(s, 2.8, 3.2)), () => { add(ring(P, { x: 400, y: 566, r: 46, k, n: 2, color: P.main, gap: 0.45, width: 7 })); say(e, 475, 578, T.salt, 32, P.ink, 'start'); });
  const m = (F - F0) / (0.29 - F0); if (m > 0.02) { add(beam(P, { x: 880, y1: 235, y2: 235 + 105, value: 40 + 200 * m, k, color: mix(P.accent, P.ground, 0.45) })); say(e, 845, 270, T.melt, 32, P.accent, 'end'); }
  say(e, 530, 855, T.strength + ' ' + fmt(100 * f, 0) + ' %', 44, f > 0.5 ? P.main : P.accent); const g = v => currentPotential((v * Q0) / 100, F), lim = [-55, 128], V = Array.from({ length: 62 }, (_, i) => g(lim[0] + 3 * i)), lo = Math.min(...V), hi = Math.max(...V); add(valley(P, { x: 1130, y: 330, w: 620, h: 420, k, f: g, lim, range: [lo - 0.06 * (hi - lo), hi], at: (100 * q) / Q0, color: f > 0.5 ? P.main : P.accent })); const X = v => 1130 + (620 * (v - lim[0])) / (lim[1] - lim[0]);
  say(e, X(-14), 830, T.stopped, 32, P.accent); say(e, X(100), 830, T.flows, 32, P.main); if (s > 9) say(e, 960, 945, T.ipcc, 34, P.ink); return { F, flow: 100 * f, q };
}
