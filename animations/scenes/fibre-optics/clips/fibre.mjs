// A fibre: light that meets the wall at a shallow angle never finds the way out.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { fibre, ray, zigzag, along } from '../../../engine/refraction.mjs';
import { enter, cone, bounces } from '../../../engine/physics/optics/snell.mjs';
import { FIBRE, CORE, D } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 3.4, 6.6, 9.4, 12.4]; const X1 = 380, X2 = 1500, Y = 440, H = 42, CLAD = 100, COAT = 26, V = 600;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, i = s < 1 ? -1 : s < 4 ? 0 : 1, a = i > 0 ? 10 : 20, q = enter(a, FIBRE), slope = Math.tan(q.inside * D), t = i > 0 ? s - 4 : s - 1, start = [X1 - 230, Y + 230 * Math.tan(a * D)], big = cone(FIBRE);
  faded(e, seg(s, 7.4, 7.8), () => { const h = 230 * Math.tan(big * D); add('<path d="M' + X1 * k + ' ' + Y * k + 'L' + (X1 - 230) * k + ' ' + (Y - h) * k + 'V' + (Y + h) * k + 'Z" fill="' + P.extra + '" fill-opacity=".45"/>'); say(e, 140, 345, '± ' + fmt(big, 0) + '°', 42, dark(P.extra), 'start'); });
  fibre(e, { x1: X1, x2: X2, y: Y, core: H, clad: CLAD, coat: COAT }); say(e, 1600, Y + 78, T.clad + ' ' + fmt(FIBRE.n2, 2), 32, P.ink, 'start'); say(e, 1600, Y + 126, T.coat, 32, P.ink, 'start'); say(e, 1600, Y + 12, T.core + ' ' + fmt(FIBRE.n1, 2), 32, P.ink, 'start');
  if (i >= 0) { const path = i > 0 ? [start, ...zigzag({ x1: X1, x2: X2 + 70, y: Y, half: H, slope: -slope })] : (() => { const x = X1 + H / slope, w = Math.acos((FIBRE.n1 * Math.cos(q.inside * D)) / FIBRE.n2) / D, c = (CLAD - H) / Math.tan(w * D); return [start, [X1, Y], [x, Y - H], [x + c, Y - CLAD], [x + c + 60, Y - CLAD - 16]]; })(); ray(e, along(path, V * t), { width: 8, head: false }); if (i === 0) faded(e, seg(s, 2.4, 2.8), () => say(e, 960, 282, T.leaks, 36, P.main, 'start')); } else say(e, 220, Y + 12, '?', 60, P.main);
  const row = (y, n, v, c) => { say(e, 380, y, n, 38, P.ink, 'start'); say(e, 1130, y, v, 44, c, 'end'); }; if (i >= 0) { row(660, T.enter, a + '°', P.main); row(722, T.wall, fmt(q.wall, 1) + '°', P.main); row(784, T.need, fmt(q.limit, 1) + '°', P.ink); faded(e, seg(t, 0.8, 1.2), () => say(e, 1200, 722, q.stays ? T.yes : T.no, 40, q.stays ? P.accent : P.main, 'start')); }
  faded(e, seg(s, 10.2, 10.6), () => { say(e, 380, 866, T.count, 38, P.ink, 'start'); say(e, 1130, 866, fmt(bounces(10, FIBRE, 1000, CORE) / 1e6, 1) + ' ' + T.million, 44, P.main, 'end'); say(e, 380, 928, T.mirror, 34, P.ink, 'start'); }); return { ...q, million: bounces(10, FIBRE, 1000, CORE) / 1e6, cone: big, mirror: 0.99 ** 100 };
}
