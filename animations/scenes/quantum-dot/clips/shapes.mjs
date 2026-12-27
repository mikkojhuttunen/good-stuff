// Beyond the core course: orbitals with places where the electron is never found.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { finds } from '../../../engine/clouds.mjs';
import { curve } from '../../../engine/plot.mjs';
import { cut, psi, boxWave } from '../../../engine/physics/quantum.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const NAMES = ['1s', '2s', '2p'], PTS = NAMES.map((n, i) => cut(n, 1600, 20 + i)), XS = [260, 700, 1150], Y = 520, Z = [0.42, 0.42, 0.42], from = [0.2, 4.4, 8.6];
export function draw(e) {
  const { P, k, T, s, add, dark } = e, C = [P.accent, dark(P.extra), P.main]; NAMES.forEach((n, i) => { const u = i ? seg(s, from[i], from[i] + 1.8) : 1; if (!u) return; const pts = PTS[i].slice(0, Math.round(1600 * u)); add(finds(P, pts, { x: XS[i], y: Y, k, scale: Z[i], size: 5, color: C[i], op: 0.6 })); say(e, XS[i], 802, n, 44, C[i]); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.shapes, 620, 460); const mark = seg(s, 13, 13.6), ring = 2 * 52.9177 * Z[1]; faded(e, mark, () => { add('<circle cx="' + XS[1] * k + '" cy="' + Y * k + '" r="' + ring * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-dasharray="' + 10 * k + ' ' + 9 * k + '"/><path d="M' + (XS[2] - 190) * k + ' ' + Y * k + 'H' + (XS[2] + 190) * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-dasharray="' + 10 * k + ' ' + 9 * k + '"/>'); say(e, 120, 860, T.node, 36, P.ink, 'start'); }); faded(e, seg(s, 17, 17.6), () => { [1, 2, 3].forEach((n, i) => { const x = 960 + 165 * i; add(curve(Array.from({ length: 41 }, (_, j) => [j / 40, boxWave(n, j / 40)]), ([u, v]) => [(x + 130 * u) * k, (905 - 30 * v) * k], C[i], 6, k)); }); say(e, 120, 916, T.same, 34, dark(P.extra), 'start'); }); return { node: 2 * 52.9177, onRing: Math.abs(psi('2s', 105.8354, 0)) };
}
