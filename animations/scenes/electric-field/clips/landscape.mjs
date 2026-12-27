// The potential of a pair as a landscape: a hill at plus, a valley at minus. The field is the slope downhill, one direction at a time; lines of equal height at the end.
import { surface, contour } from '../../../engine/board.mjs';
import { fieldLines } from '../../../engine/magnets.mjs';
import { charge } from '../../../engine/charges.mjs';
import { eio, seg, r1 } from '../../../engine/core.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { slope } from '../../../engine/physics/calculus.mjs';
import { landV, landLines } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 5.2, 8.4, 11.2]; const S = 1.9, UP = 4.6;   // height units per kV, and the level of 0 V

const LEVELS = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2], memo = new Map(), rings = v => { if (!memo.has(v)) memo.set(v, contour(landV, [-9, 9, -6, 6], v, 72)); return memo.get(v); };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, first = s < 6.4, show = first ? seg(s, 1, 1.8) * (1 - seg(s, 5.9, 6.4)) : seg(s, 6.4, 7.2) * (1 - seg(s, 9.8, 10.3)), map = seg(s, 10.3, 10.8), u = first ? -1.6 + 1.6 * eio(seg(s, 2.4, 5)) : -2 + 4 * eio(seg(s, 7.2, 8.3)) - 4 * eio(seg(s, 8.7, 9.8)), f = (x, y) => UP + S * landV(x, y);
  const R = surface(P, o, { f, lim: [-9, 9, -6, 6], at: [560 * k, 690 * k], scale: 41, k, az: 28, el: 34, n: 34, tangent: 2, cut: show > 0 ? { dir: first ? 'x' : 'y', at: 0, u, show } : null }); add(R.svg);
  for (const [x, sg] of [[-4, 1], [4, -1]]) { const q = R.px(x, 0, f(x, 0)); add(charge(P, o, { x: q[0], y: q[1] - 46 * k, k, sign: sg, r: 20 })); }
  if (map > 0) { const on = ([x, y]) => R.px(x, y, f(x, y) + 0.03).map(r1).join(' '); let d = ''; for (const v of LEVELS) for (const [a, b] of rings(v)) d += 'M' + on(a) + 'L' + on(b);
    add('<g opacity="' + r1(map * 10) / 10 + '"><path d="' + d + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '" stroke-linecap="round"/>', fieldLines(P, o, { lines: landLines, tf: ([x, y]) => R.px(x, y, f(x, y) + 0.05), k, color: P.extra, width: 6, op: 1, mark: 0.55 }), '</g>'); }
  const X = 1250; faded(e, map, () => { say(e, X, 480, T.equal, 34, P.ink, 'start'); say(e, X, 540, T.fieldLine, 34, dark(P.extra), 'start'); }); say(e, X, 330, T.landHeight, 32, P.ink, 'start'); say(e, X, 375, T.landLaw, 32, P.ink, 'start');
  if (show > 0) { const V = first ? landV(u, 0) : landV(0, u), E = -(first ? slope(x => landV(x, 0), u) : slope(y => landV(0, y), u)) * 100, c = first ? P.main : dark(P.extra); say(e, X, 480, first ? T.alongX : T.alongY, 34, c, 'start'); say(e, X, 575, T.pot, 32, P.ink, 'start'); say(e, X, 635, (Math.abs(V) < 0.005 ? '0' : fmt(V, 2)) + ' kV', 52, P.ink, 'start'); say(e, X, 735, T.fieldIs, 32, P.ink, 'start'); say(e, X, 800, (Math.abs(E) < 0.5 ? '0' : fmt(E, 0)) + ' kV/m', 60, c, 'start'); return { V, E, first }; }
  return { V: null, E: null, first };
}
