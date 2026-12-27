// Beyond the core course: energy moves from the calm places to the strong ones. Two lamps: the pattern jumps so fast that only the mean is seen.
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { raster, spot } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.8, 3.4, 6, 8.75, 12.6]; const BOX = { x: 120, y: 262, w: 900, h: 560 }, LW = 80, S1 = [180, 422], S2 = [180, 662], K = (2 * Math.PI) / LW, JUMPS = [0, 2.2, 5.1, 3.4, 0.9, 4.2];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 7.4 ? 0 : 1 + Math.min(4, Math.floor((s - 7.4) / 0.6)), ph = JUMPS[n], g0 = 1 - eio(seg(s, 10.6, 11.6)), I = (gap) => 2 + 2 * g0 * Math.cos(K * gap + ph), lamps = s >= 7.2; raster(e, BOX, (x, y) => I(Math.hypot(x - S2[0], y - S2[1]) - Math.hypot(x - S1[0], y - S1[1])) / 4, mix(P.ink, '#000000', 0.8), mix(P.extra, P.ground, 0.45)); spot(e, ...S1, P.main, 13); spot(e, ...S2, P.main, 13); say(e, 570, 880, lamps ? T.lamps : T.same, 36, P.ink);
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 500 * k, h: 440 * k, xlim: [0, 3], ylim: [0, 4.5], xlabel: T.gapAxis, ylabel: T.power, k, ticks: { x: [0, 1, 2, 3].map(v => [v, String(v)]), y: [0, 1, 2, 4].map(v => [v, String(v)]) } }), run = Array.from({ length: 121 }, (_, i) => i / 40).map(v => [v, I(v * LW)]); add(g.axes); faded(e, seg(s, 1.6, 2.1), () => { add(curve(run, g.tf, dark(P.extra), 7, k), dotted([g.tf([0, 1]), g.tf([3, 1])], P.accent, k, 6)); say(e, 1712, g.tf([0, 1])[1] / k + 10, T.single, 30, P.accent, 'start'); }); faded(e, seg(s, 4.4, 4.9), () => { add(dotted([g.tf([0, 2]), g.tf([3, 2])], P.main, k, 7)); say(e, 1712, g.tf([0, 2])[1] / k + 10, T.mean, 30, P.main, 'start'); say(e, 1450, 915, T.kept, 38, P.main); }); const N = 3000; let m = 0; for (let i = 0; i < N; i++) m += I(((i + 0.5) / N) * 3 * LW) / N; return { mean: m, top: 4, n, even: g0 === 0 };
}
