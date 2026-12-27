// Where is the electron? One find tells little, a thousand draw the cloud.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted, dot } from '../../../engine/board.mjs';
import { finds } from '../../../engine/clouds.mjs';
import { found, inside, radial, A0 } from '../../../engine/physics/quantum.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const ALL = found(2000), C = [390, 580], Z = 1.15, BIN = 15, TOP = 270;
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 4.6 ? 0 : s < 8.6 ? 1 + Math.floor(9 * seg(s, 5, 6.4)) : s < 12.8 ? 10 + Math.round(190 * seg(s, 8.6, 10.8)) : 200 + Math.round(1800 * seg(s, 12.8, 14.8)), pts = ALL.slice(0, n); add(finds(P, pts, { x: C[0], y: C[1], k, scale: Z, size: n > 300 ? 6 : 11, op: n > 300 ? 0.5 : 0.8 })); add(dot([C[0] * k, C[1] * k], P.main, k, 12)); say(e, C[0], n ? 880 : C[1] + 60, n ? T.finds + ' ' + n : T.nucleus, 36, n ? P.accent : P.main); choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.orbital, 760, 480);
  faded(e, seg(s, 3.9, 4.4), () => { const f = v => v / (Math.max(n, 1) * BIN), top = 0.0125, g = plot(P, o, { x: 840 * k, y: 340 * k, w: 540 * k, h: 400 * k, xlim: [0, TOP], ylim: [0, top], xlabel: T.distance, ylabel: T.share, k, ticks: { x: [0, 50, 100, 150, 200, 250].map(v => [v, String(v)]), y: [] } }); if (n >= 10) for (let b = 0; b < TOP / BIN; b++) { const c = pts.filter(q => q.r >= b * BIN && q.r < (b + 1) * BIN).length; if (c) { const p = g.tf([b * BIN, Math.min(top, f(c))]), q = g.tf([(b + 1) * BIN, 0]); add('<rect x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" width="' + (q[0] - p[0] - 2 * k).toFixed(1) + '" height="' + (q[1] - p[1]).toFixed(1) + '" fill="' + P.accent + '" fill-opacity=".4"/>'); } } add(g.axes); faded(e, seg(s, 16.6, 17.2), () => { add(curve(Array.from({ length: 91 }, (_, i) => [3 * i, radial(3 * i)]), g.tf, P.main, 7, k), dotted([g.tf([A0, 0]), g.tf([A0, radial(A0)])], P.main, k, 6)); const p = g.tf([A0, radial(A0)]); say(e, p[0] / k + 30, p[1] / k - 6, '53 pm', 36, P.main, 'start'); }); });
  faded(e, seg(s, 17, 17.6), () => say(e, 120, 938, T.shell, 34, dark(P.extra), 'start')); return { n, ninety: inside(141), most: A0 };
}
