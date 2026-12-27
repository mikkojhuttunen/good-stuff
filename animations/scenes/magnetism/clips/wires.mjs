// Two wires side by side: currents the same way pull together, opposite currents push apart.
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { wireForce } from '../../../engine/physics/magnetics.mjs';
import { wire, wireLines } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6.4, 9.4, 12.6]; const C = [560, 560], U = 100, LV = v => v.map(x => x);

export function draw(e) {
  const { P, k, T, s, fmt, dark } = e, turn = s < 4.6 ? 1 : -1, share = s < 4.6 ? seg(s, 1.2, 1.8) * (1 - seg(s, 4.1, 4.5)) : seg(s, 4.8, 5.4), pull = turn > 0 ? -30 * eio(seg(s, 2, 3.2)) : 30 * eio(seg(s, 5.2, 6.2)), d = 1.5 + pull / U, on = s < 1 ? 0 : 1, W = [{ x: -d, y: 0, I: 1 }, { x: d, y: 0, I: turn }];
  faded(e, share, () => wireLines(e, W, { lim: [-4.3, 4.3, -2.7, 2.7], at: C, scale: U, levels: turn > 0 ? [-2.4, -1.7, -1.15, -0.72, -0.3, 0.4] : [-1.7, -1.1, -0.65, -0.3, 0.3, 0.65, 1.1, 1.7], n: 110, mark: 0.05 })); wire(e, C[0] - d * U, C[1], 1, 34); wire(e, C[0] + d * U, C[1], on ? turn : 1, 34);
  const f = turn > 0 ? seg(s, 1.8, 2.3) * (s < 4.6 ? 1 : 0) : seg(s, 5.2, 5.7); faded(e, f, () => { for (const v of [-1, 1]) arrow(e, [C[0] + v * d * U - v * 46 * turn, C[1]], [C[0] + v * d * U - v * (46 + (d - 0.62) * U * 0.9) * turn, C[1]], P.main, 12); const X = C[0] + d * U; arrow(e, [X, C[1] - 44], [X, C[1] - 150], P.accent, 11); say(e, X + 24, C[1] - 112, 'B', 40, P.accent, 'start'); say(e, X + turn * -80, C[1] + 62, 'F', 40, P.main); say(e, C[0], 948, T.why, 32, P.accent); }); say(e, C[0], 895, s < 1 ? T.between : turn > 0 ? T.sameWay : T.opposite, 38, s < 1 ? P.ink : P.main);
  faded(e, seg(s, 2.6, 3), () => { say(e, 1160, 370, T.same2[0], 34, P.ink, 'start'); say(e, 1160, 418, T.same2[1], 34, P.main, 'start'); }); faded(e, seg(s, 5.8, 6.2), () => { say(e, 1160, 500, T.opp2[0], 34, P.ink, 'start'); say(e, 1160, 548, T.opp2[1], 34, P.main, 'start'); });
  const cord = wireForce(10, 10, 0.005) * 1000, fault = wireForce(10000, 10000, 0.1); faded(e, seg(s, 7.4, 7.9), () => say(e, 1160, 645, 'F / l = ' + T.mu + ' I I / (2π d)', 42, P.accent, 'start')); faded(e, seg(s, 8.4, 8.9), () => { say(e, 1160, 735, T.cord, 32, P.ink, 'start'); say(e, 1160, 788, fmt(cord, 0) + ' mN/m', 44, P.accent, 'start'); }); faded(e, seg(s, 10.6, 11.1), () => { say(e, 1160, 868, T.fault, 32, P.ink, 'start'); say(e, 1160, 925, fmt(fault, 0) + ' N/m', 48, P.main, 'start'); }); return { cord, fault, d };
}
