// The whole plant: two closed loops and the sea. 4300 MW of heat, 1600 MW of electricity.
import { vessel, pipe, marks } from '../../../engine/nuclei.mjs';
import { wheel, box } from '../../../engine/grid.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path, body } from '../../../engine/orbits.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg } from '../../../engine/core.mjs';
import { OL3, burnt } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8, 11];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark, o } = e, hot = mix(P.main, P.ground, 0.55), cold = P.lens || mix(P.accent, P.ground, 0.35), run = Math.max(0, s) * 130, on = [1, seg(s, 1.2, 1.8), seg(s, 3.8, 4.4), seg(s, 6.4, 7), seg(s, 9, 9.6)], b = burnt(OL3.thermal), sea = OL3.thermal - OL3.electric, num = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, v > 9999 ? ' ' : ''), P1 = [[330, 500], [560, 500], [560, 650]], P2 = [[560, 650], [560, 715], [330, 715]], S1 = [[640, 400], [640, 360], [930, 360], [930, 440]], S2 = [[1010, 770], [1010, 802], [640, 802], [640, 700]], W1 = [[1170, 690], [935, 690], [935, 713]], W2 = [[935, 713], [935, 735], [1170, 735]];
  faded(e, on[1], () => { add('<rect x="' + 510 * k + '" y="' + 400 * k + '" width="' + 180 * k + '" height="' + 330 * k + '" rx="' + 60 * k + '" fill="' + cold + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>'); add(pipe(P, S1, { k, color: mix(P.ink, P.ground, 0.12) })); });
  if (on[1] < 1) faded(e, 1 - on[1], () => add(pipe(P, [[560, 500], [560, 715]], { k, color: hot })));
  add(pipe(P, P1, { k, color: hot }), pipe(P, P2, { k, color: cold }), marks(P, [...P1, ...P2], { k, phase: run }), vessel(P, { x: 330, y: 800, k, z: 1.15, rods: 0.25, hot: 1 })); say(e, 330, 850, T.reactor, 32, P.ink);
  faded(e, on[1], () => { say(e, 600, 850, T.maker, 32, P.ink); add(marks(P, S1, { k, phase: run * 1.5, gap: 32, r: 4 })); say(e, 785, 328, T.steam, 28, P.ink); });
  faded(e, on[2], () => { add('<path d="M' + 870 * k + ' ' + 440 * k + 'L' + 1050 * k + ' ' + 395 * k + 'V' + 575 * k + 'L' + 870 * k + ' ' + 530 * k + 'Z" fill="' + mix(P.ink, P.ground, 0.18) + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>', path(P, [[1050, 485], [1130, 485]], { k, width: 12 }), wheel(P, { x: 1185, y: 485, r: 68, k, angle: -Math.max(0, s) * 2.2, color: P.extra, heavy: 0.25 })); for (let i = 0; i < 4; i++) { const x = 895 + 45 * i, h = 40 + 11 * i; add(path(P, [[x, 485 - h], [x, 485 + h]], { k, width: 5 + 2 * Math.cos(s * 6 + i) })); } say(e, 980, 625, T.turbine, 32, P.ink, 'end'); say(e, 1185, 600, T.generator, 32, P.ink); });
  faded(e, on[3], () => { add(pipe(P, [[1010, 580], [1010, 650]], { k, color: mix(P.ink, P.ground, 0.12) }), pipe(P, S2, { k, color: cold }), box(P, { x: 1010, y: 712, w: 210, h: 118, k, color: cold }), pipe(P, W1, { k, color: mix(P.accent, P.ground, 0.7) }), pipe(P, W2, { k, color: hot }), marks(P, S2, { k, phase: run }), marks(P, W1, { k, phase: run }), marks(P, W2, { k, phase: run }), '<rect x="' + 1170 * k + '" y="' + 670 * k + '" width="' + 130 * k + '" height="' + 130 * k + '" fill="' + mix(P.accent, P.ground, 0.6) + '"/>'); say(e, 800, 775, T.water, 28, P.accent); say(e, 1010, 850, T.condenser, 32, P.ink); say(e, 1235, 850, T.sea, 32, P.accent); });
  const X = 1360, row = (y, n, v, c, q) => faded(e, q, () => { say(e, X, y, n, 32, P.ink, 'start'); say(e, 1820, y + 42, v, 42, c, 'end'); }); row(340, T.heat, num(OL3.thermal / 1e6) + ' MW', P.main, on[0]); row(440, T.electric, num(OL3.electric / 1e6) + ' MW', dark(P.extra), on[2]); row(540, T.toSea, num(sea / 1e6) + ' MW', P.accent, on[3]); row(640, T.uranium, fmt(b.kgPerDay, 1) + ' kg', P.main, on[4]); row(740, T.coal, num(Math.round(b.coalPerDay / 1e6) * 1000) + ' t', P.ink, on[4]); row(840, T.vanish, fmt(b.gramsLost, 0) + ' g', P.main, on[4]); say(e, 640, 930, T.example, 28, P.ink); return { eta: OL3.electric / OL3.thermal, sea, kg: b.kgPerDay, coal: b.coalPerDay, grams: b.gramsLost };
}
