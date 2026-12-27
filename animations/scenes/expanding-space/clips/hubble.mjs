// Twice as far, twice as fast: seen from every galaxy in the same way.
import { spiral } from '../../../engine/cosmos.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { SUPERNOVAE, MPC, slope } from '../../../engine/physics/cosmos.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6.2, 9, 12.6]; const PTS = SUPERNOVAE.map(([, v, d]) => [d * MPC, v]).sort((a, b) => a[0] - b[0]), H = slope(PTS), GAP = 105;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, a = 1 + 0.45 * seg(s, 0.8, 5) , home = s < 6.4 ? 0 : 1, row = (y, me, n, on) => { for (let i = -2; i <= 3; i++) { const x = 510 + i * GAP * a; spiral(e, x, y, 30, i, i === me ? P.accent : P.main); if (on > 0 && i !== me) { const d = (i - me) * GAP * a; arrow(e, [x, y - 58], [x + d * 0.2 * on, y - 58], P.main, 8); } } const x = 510 + me * GAP * a; say(e, x, y + 78, n, 32, P.accent); }; row(430, 0, T.we, s > 2.2 ? seg(s, 2.2, 2.8) : 0); faded(e, seg(s, 4.6, 5), () => { row(700, 1, T.they, seg(s, 5.2, 5.9)); }); say(e, 130, 320, T.arrows, 32, P.ink, 'start');
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 1000], ylim: [0, 22], xlabel: T.dist, ylabel: T.speed, k, ticks: { x: [0, 250, 500, 750, 1000].map(v => [v, String(v)]), y: [0, 5, 10, 15, 20].map(v => [v, String(v)]) } }); add(g.axes); PTS.forEach(([d, v], i) => { if (s > 7 + 0.1 * i) add(dot(g.tf([d, v / 1000]), P.main, k, 11)); }); const u = seg(s, 8.4, 8.9); if (u > 0) add(curve([[0, 0], [1000 * u, H * u]], g.tf, P.accent, 6, k)); faded(e, seg(s, 8.6, 9), () => { say(e, 1470, 905, 'v = H d', 42, P.accent); say(e, 1470, 952, 'H = ' + fmt(H, 0) + ' km/s ' + T.per, 32, P.accent); }); faded(e, seg(s, 7.4, 7.8), () => say(e, 1215, 385, T.example, 28, P.ink, 'start')); return { H, v300: 300 * H, home };
}
