// From one loop to a coil: the loops add up, and the coil is a magnet that can be switched off.
import { barMagnet, fieldLines } from '../../../engine/magnets.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { coilB, closedLines, longCoil, rodGain } from '../../../engine/physics/magnetism.mjs';
import { wire } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6, 9, 12.6]; const C = [560, 570], U = 100, A = 1, make = (n, L) => { const B = coilB({ n, a: A, L, I: 1 }), q = closedLines(B, [0.0005, 0.28, 0.5, 0.68, 0.82], { step: 0.04, zMax: 5, rMax: 3.4 }); return { n, L, lines: q.map(l => l.pts) }; }, SETS = [make(1, 0), make(3, 1.2), make(11, 4)], N = 400, I = 2, LEN = 0.2, ROD = 10;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, j = s < 2 ? 0 : s < 4.6 ? 1 : 2, S = SETS[j], iron = seg(s, 10.2, 10.8), same = seg(s, 7.2, 7.6) * (1 - seg(s, 9.6, 10)), keep = q => q[0] > 120 * k && q[0] < 1020 * k && q[1] > 285 * k && q[1] < 855 * k;
  faded(e, iron, () => add('<rect x="' + (C[0] - 235) * k + '" y="' + (C[1] - 62) * k + '" width="' + 470 * k + '" height="' + 124 * k + '" fill="' + P.ink + '" fill-opacity=".28" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>')); for (const v of [1, -1]) add(fieldLines(P, o, { lines: S.lines, tf: ([z, r]) => [(C[0] + z * U) * k, (C[1] - v * r * U) * k], k, keep, mark: 0.5, width: 3 + 3 * iron }));
  faded(e, same, () => add(barMagnet(P, o, { x: C[0] * k, y: C[1] * k, k, length: 440, width: 150 }))); for (let i = 0; i < S.n; i++) { const x = C[0] + (S.n > 1 ? S.L * (i / (S.n - 1) - 0.5) : 0) * U; wire(e, x, C[1] - A * U, 1, 17); wire(e, x, C[1] + A * U, -1, 17); } if (j === 2) faded(e, Math.max(same, iron), () => { say(e, C[0] + 262, C[1] - 34, 'N', 44, P.main, 'start'); say(e, C[0] - 262, C[1] - 34, 'S', 44, P.accent, 'end'); });
  faded(e, 1 - seg(s, 4.4, 4.8), () => { const x = 1480, y = 660; add('<path d="M' + (x - 170) * k + ' ' + (y + 60) * k + 'L' + (x + 110) * k + ' ' + (y + 60) * k + 'L' + (x + 170) * k + ' ' + (y - 60) * k + 'L' + (x - 110) * k + ' ' + (y - 60) * k + 'Z" fill="none"/><ellipse cx="' + x * k + '" cy="' + y * k + '" rx="' + 62 * k + '" ry="' + 140 * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 16 * k + '"/><ellipse cx="' + x * k + '" cy="' + y * k + '" rx="' + 62 * k + '" ry="' + 140 * k + '" fill="none" stroke="' + P.extra + '" stroke-width="' + 9 * k + '"/>'); arrow(e, [x - 200, y], [x + 220, y], P.accent, 8); wire(e, x, y - 140, 1, 20); wire(e, x, y + 140, -1, 20); say(e, x, y + 215, T.loopView, 32, P.ink); });
  say(e, C[0], 905, T.cutView, 32, P.ink); say(e, 1180, 380, T.loops, 34, P.ink, 'start'); say(e, 1180, 440, String(S.n), 52, P.accent, 'start'); const B = longCoil(N, I, LEN), G = rodGain(ROD); faded(e, seg(s, 4.8, 5.3), () => { say(e, 1180, 530, T.inside, 34, P.ink, 'start'); say(e, 1180, 590, 'B = ' + T.mu + ' N I / l', 44, P.accent, 'start'); }); faded(e, seg(s, 7.6, 8), () => { say(e, 1180, 680, T.example, 32, P.ink, 'start'); say(e, 1180, 735, fmt(B * 1000, 0) + ' mT', 48, P.accent, 'start'); }); faded(e, iron, () => { say(e, 1180, 825, T.core, 32, P.ink, 'start'); say(e, 1180, 885, fmt(B * G, 2) + ' T', 52, P.main, 'start'); }); return { n: S.n, mT: B * 1000, core: B * G, gain: G };
}
