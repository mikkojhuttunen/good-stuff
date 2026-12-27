// Past 90 degrees more angle gives less power: the rotor runs away and is cut off.
import { dotted } from '../../../engine/board.mjs';
import { say } from '../../../engine/pair.mjs';
import { limit, over, lost } from '../setup.mjs';
import { machine, power } from './angle.mjs';

const END = lost(); export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
const T90 = (() => { let t = 0; while (limit().at(t).d < Math.PI / 2) t += 0.005; return t; })(); export const T130 = (() => { let t = T90; while (limit().at(t).d < 2.27) t += 0.002; return t; })(), keys = [0, 3.4, T90, T130, 9.6];

export function draw(e) {
  const { P, k, T, s, add } = e, t = Math.max(0, Math.min(s, END)), gone = s >= END, d = limit().at(t).d, pm = over(t); machine(e, d, pm, gone); const g = power(e, d, pm, gone); add(dotted([g.tf([90, 0]), g.tf([90, 1.12])], P.ink, k, 3)); say(e, 1470, 940, gone ? T.cut : t > T90 + 0.05 ? T.falling : T.most, 32, t > T90 + 0.05 ? P.main : P.ink); return { d: (d * 180) / Math.PI, pm, gone, t90: T90, end: END };
}
