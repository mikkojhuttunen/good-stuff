// A ski holiday in Lapland, 800 km away, and it is freezing: consumption 20 % higher. How far on the first battery?
import { lanes } from '../draw.mjs';
import { say } from '../../../engine/pair.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { range, WINTER } from '../setup.mjs';

export const spec = { dur: 8.5, t0: 0.5, slow: 1 }; const END = [0, 1, 2].map(i => range(i, WINTER)), V = 70;
export const keys = [0, 0.8 + END[0] / V, 0.8 + END[1] / V, 0.8 + END[2] / V, 7.4];

export function draw(e) {
  const { s, P, k, T, add, dark } = e, km = END.map(r => Math.min(r, Math.max(0, s - 0.8) * V)); lanes(e, { km, end: END, w: WINTER, sums: true });
  add(vector(1500 * k, 255 * k, 1840 * k, 255 * k, { color: P.extra, k, width: 9, o: e.o })); say(e, 1480, 266, T.goal, 36, dark(P.extra), 'end');
  return { km };
}
