// The same triangle elsewhere, and what remains true when the line is not straight.
import { say, faded } from '../../../engine/pair.mjs';
import { curve } from '../../../engine/plot.mjs';
import { area } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { BENT, bent, bentWork } from '../../../engine/physics/capenergy.mjs';
import { qu, shape, dash } from '../draw.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0.6, 2.6, 4.6, 7.8, 11.2];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, q = 13.5, W = bentWork(q / 1e3, BENT) * 1e3, U = bent(q / 1e3, BENT), tri = (q * U) / 2;
  T.cases.forEach((c, i) => faded(e, i ? seg(s, 2 * i - 0.4, 2 * i + 0.1) : 1, () => { const y = 330 + 215 * i, x = 200, w = 330, h = 150, A = [x * k, (y + h) * k], B = [(x + w * 0.85) * k, (y + h) * k], C = [(x + w * 0.85) * k, (y + 12) * k]; add(shape(e, [A, B, C], P.lens || P.accent, 0.8), path(P, [[x, y], [x, y + h], [x + w, y + h]], { k, width: 4 }), path(P, [[x, y + h], [x + w * 0.85, y + 12]], { k, width: 6, color: P.main })); say(e, x - 14, y + 26, c[2], 34, P.ink, 'end'); say(e, x + w + 14, y + h + 10, c[1], 34, P.ink, 'start'); say(e, 610, y + 60, c[0], 32, P.ink, 'start'); say(e, 610, y + 118, c[3], 44, P.main, 'start'); if (c[4]) say(e, 830, y + 116, c[4], 27, P.ink, 'start'); }));
  const on = seg(s, 5.8, 6.4); faded(e, on, () => { const g = qu(e, { h: 420 }), f = x => bent(x / 1e3, BENT); add(area(P, { tf: g.tf, f, a: 0, b: q, k }), g.axes, curve(Array.from({ length: 51 }, (_, i) => (q * i) / 50).map(x => [x, f(x)]), g.tf, P.main, 6, k), curve([[0, 0], [q, U]], g.tf, dark(P.extra), 5, k, dash(k, 16, 9))); say(e, 1190, 398, T.bent, 30, P.ink, 'start'); say(e, 1160, 885, T.trueArea, 32, P.ink, 'start'); say(e, 1790, 885, fmt(W, 0) + ' mJ', 40, P.main, 'end'); say(e, 1160, 928, '½ Q U', 32, dark(P.extra), 'start'); say(e, 1790, 928, fmt(tri, 0) + ' mJ', 40, dark(P.extra), 'end'); });
  faded(e, seg(s, 9.6, 10.2), () => { say(e, 1475, 968, T.law, 27, P.ink); }); return { W, tri };
}
