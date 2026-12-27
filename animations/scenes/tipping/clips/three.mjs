// Three different things that are often mixed up: strengthening, tipping and running away.
import { valley } from '../../../engine/landscape.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { eio, seg } from '../../../engine/core.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.6, 6.8, 9.2]; const TWO = u => 0.42 + 3.2 * u ** 4 - 2.4 * u * u - 0.12 * u, SLOPE = u => 0.95 - 0.44 * (u + 1);

export function draw(e) {
  const { P, k, T, s, add } = e, u1 = 0.45 * (1 - Math.exp(-Math.max(0, s - 0.8) * 2)), H = [u => 1.1 * (u - u1) ** 2, TWO, SLOPE], b = eio(seg(s, 2.8, 4.2)), u2 = -0.62 + 1.24 * b, c = seg(s, 5, 6.6), u3 = -0.86 + 1.7 * c * c, at = [u1, u2, u3];
  [T.strengthen, T.tips, T.runs].forEach((name, i) => { const x = 130 + 590 * i, on = s >= [0, 2.4, 4.6][i] || s < 0.4 ? 1 : 0.3; faded(e, on, () => { say(e, x + 235, 290, name, 40, [P.accent, P.extra, P.main].map((q, j) => (j === 1 ? e.dark(q) : q))[i]); if (i === 2 && s > 6.4) add(vector((x + 300) * k, 392 * k, (x + 440) * k, 440 * k, { color: P.main, k, width: 7, o: e.o })); if (i === 0) add(vector((x + 235) * k, 672 * k, (x + 235 + 235 * u1) * k, 672 * k, { color: P.accent, k, width: 7, o: e.o })); add(valley(P, { x, y: 340, w: 470, h: 300, k, f: H[i], lim: [-1, 1], range: [-0.1, 1.15], at: at[i], color: [P.accent, P.extra, P.main][i] })); }); faded(e, seg(s, [1.4, 3.6, 5.8][i], [2, 4.2, 6.4][i]), () => T.lines[i].forEach((line, j) => say(e, x + 235, 730 + 50 * j, line, 32, P.ink))); });
  if (s > 7.6) say(e, 960, 930, T.warn, 36, P.ink); return { at };
}
