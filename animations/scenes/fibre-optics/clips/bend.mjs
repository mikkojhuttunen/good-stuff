// Why light bends: the wave is slower in glass, and one edge of the beam slows down first.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { angleArc } from '../../../engine/plane.mjs';
import { slab, normal, crests, ray } from '../../../engine/refraction.mjs';
import { GLASS, refract } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [2, 3.7, 6, 8.4, 11.6]; const X = 540, Y = 560, A = 45, B = refract(A, 1, GLASS);

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, front = Math.max(-330, -400 + 130 * s), wave = (y, len, u) => { const w = 2 * Math.PI / len, n = 120, L = 480 * u; if (L < 2) return; let d = ''; for (let i = 0; i <= n; i++) { const x = (L * i) / n; d += (i ? 'L' : 'M') + ((1230 + x) * k).toFixed(1) + ' ' + ((y - 34 * Math.sin(w * x)) * k).toFixed(1); } add('<path d="' + d + '" fill="none" stroke="' + P.main + '" stroke-width="' + 6 * k + '"/>'); };
  slab(e, { x1: 110, x2: 1000, y1: Y, y2: 880 }); normal(e, { x: X, y: Y, up: 300, down: 300 }); crests(e, { x: X, y: Y, a: A, b: B, front, gap: 66, n: GLASS, back: 330, deep: 285 }); say(e, 125, Y - 24, T.air, 36, P.ink, 'start'); say(e, 125, 860, T.glass, 36, P.ink, 'start');
  const u = seg(s, 6.6, 7); faded(e, u, () => { const way = (r, a, d) => [X + d * r * Math.sin(a * Math.PI / 180), Y + d * r * Math.cos(a * Math.PI / 180)]; ray(e, [way(320, A, -1), [X, Y]], { color: P.ink, width: 6 }); ray(e, [[X, Y], way(300, B, 1)], { color: P.ink, width: 6 }); angleArc(e, { x: X, y: Y, r: 215, from: 90, to: 90 + A, color: P.ink }); angleArc(e, { x: X, y: Y, r: 215, from: 270, to: 270 + B, color: P.ink }); say(e, X + 22, Y - 215, A + '°', 40, P.ink, 'start'); say(e, X - 22, Y + 235, fmt(B, 0) + '°', 40, P.ink, 'end'); });
  faded(e, seg(s, 4.4, 4.8), () => { say(e, 1230, 300, T.inAir, 36, P.ink, 'start'); wave(385, 150, seg(s, 4.6, 5.6)); say(e, 1230, 475, T.lenAir, 34, P.main, 'start'); say(e, 1230, 575, T.inGlass, 36, P.ink, 'start'); wave(660, 100, seg(s, 4.6, 5.6)); say(e, 1230, 750, T.lenGlass, 34, P.main, 'start'); }); faded(e, seg(s, 9.4, 9.8), () => { say(e, 1230, 850, T.same, 34, P.ink, 'start'); say(e, 1230, 920, 'n = 300 000 / 200 000 = ' + fmt(1.5, 1), 40, P.main, 'start'); }); return { front, B };
}
