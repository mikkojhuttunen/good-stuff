// The Finnish grid: up for the long way, down in steps towards the home.
import { say, faded } from '../../../engine/pair.mjs';
import { house } from '../../../engine/plants.mjs';
import { span, rings, hall, wire } from '../../../engine/network.mjs';
import { seg } from '../../../engine/core.mjs';
import { GRID } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.2, 7.8, 12.2]; const Y = 590, SPANS = [[430, 815, 270, 2], [945, 1220, 190, 2], [1345, 1565, 125, 2]], T0 = [360, 880, 1280, 1625], A = 548, R = 46;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, on = [0.6, 3.6, 6.2].map(t => seg(s, t, t + 0.5)), table = f => faded(e, 1 - 0.65 * seg(s, 9.6, 10), f), C = [P.main, P.accent, dark(P.extra)]; add('<path d="M' + 110 * k + ' ' + Y * k + 'H' + 1810 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); hall(e, { x: 215, y: Y }); say(e, 215, 645, T.plant, 30, P.ink); say(e, 215, 690, T.plantU, 34, P.ink);
  SPANS.forEach(([a, b, h, n], i) => faded(e, on[i], () => { const [, end, tall] = i ? SPANS[i - 1] : [0, 300, 0]; wire(e, i ? [[end, Y - tall * 0.62], [end, A], [T0[i] - R, A]] : [[end, A], [T0[0] - R, A]], 5); wire(e, [[T0[i] + R, A], [a, A], [a, Y - h * 0.62]], 5); add(span(P, { x1: a, x2: b, y: Y, h, n, k, w: 6, color: C[i] }), rings(P, { x: T0[i], y: Y - 42, s: 27, k })); const x = (a + b) / 2, g = GRID[i]; say(e, x, 700, g.U + ' kV', 48, C[i]); say(e, x, 645, T.where[i], 30, P.ink); table(() => { say(e, x, 805, fmt(g.I, 0) + ' A', 38, P.ink); say(e, x, 865, fmt(100 * g.share, g.share < 0.1 ? 1 : 0) + ' %', 38, P.main); }); }));
  faded(e, on[2], () => { wire(e, [[1565, Y - 77], [1565, A], [T0[3] - R, A]], 5); wire(e, [[T0[3] + R, A], [1692, A]], 5); add(rings(P, { x: T0[3], y: Y - 42, s: 27, k }), house(P, { x: 1740, y: Y, w: 100, k, warm: 1 })); say(e, 1735, 645, T.home, 30, P.ink); say(e, 1735, 700, '230 V', 48, P.ink); }); faded(e, seg(s, 1.4, 1.8), () => table(() => { say(e, 120, 758, T.if100, 28, P.ink, 'start'); say(e, 120, 805, T.currentWord, 32, P.ink, 'start'); say(e, 120, 865, T.lossShort, 32, P.ink, 'start'); })); faded(e, seg(s, 9.6, 10), () => say(e, 960, 940, T.finland, 38, P.main)); return { I: GRID.map(g => g.I), share: GRID.map(g => 100 * g.share) };
}
