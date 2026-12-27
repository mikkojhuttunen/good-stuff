// Beyond the core course: few pairs are fast, few get through the hill. The product has a narrow window.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { choices } from '../../../engine/story.mjs';
import { passes, pairs, window as peak } from '../../../engine/physics/fusion.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const E0 = peak(), TOP = 20, xs = Array.from({ length: 161 }, (_, i) => 0.05 + (i * (TOP - 0.05)) / 160), best = pairs(E0) * passes(E0);
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e; choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.tunnel, 420, 470);
  faded(e, seg(s, 3.9, 4.4), () => { const g = plot(P, o, { x: 170 * k, y: 330 * k, w: 760 * k, h: 440 * k, xlim: [0, TOP], ylim: [0, 1.08], xlabel: T.pairEnergy, ylabel: T.share, k, ticks: { x: [0, 5, 10, 15, 20].map(v => [v, String(v)]), y: [] } }), draws = (f, c, t, w = 6, ex = '') => { const u = seg(s, t, t + 1.6); if (u > 0) add(curve(xs.slice(0, Math.max(2, Math.round(161 * u))).map(x => [x, f(x)]), g.tf, c, w, k, ex)); }; add(g.axes); if (s > 14) add('<path d="M' + xs.map(x => g.tf([x, (pairs(x) * passes(x)) / best]).map(v => v.toFixed(1)).join(' ')).join('L') + 'L' + g.tf([TOP, 0]).join(' ') + 'L' + g.tf([0, 0]).join(' ') + 'Z" fill="' + P.main + '" fill-opacity="' + 0.18 * seg(s, 14, 14.8) + '"/>'); draws(x => pairs(x), P.accent, 4.6); draws(x => passes(x) / passes(TOP), dark(P.extra), 8.8, 6, 'stroke-dasharray="' + 16 * k + ' ' + 12 * k + '"'); draws(x => (pairs(x) * passes(x)) / best, P.main, 12.8, 8); faded(e, seg(s, 15, 15.4), () => { add(dotted([g.tf([E0, 0]), g.tf([E0, 1])], P.main, k, 6)); say(e, g.tf([E0, 0])[0] / k + 14, g.tf([0, 1.02])[1] / k, fmt(E0, 0) + ' keV', 34, P.main, 'start'); }); });
  const X = 980; faded(e, seg(s, 5.4, 5.9), () => { say(e, X, 400, T.slowOnes[0], 32, P.accent, 'start'); say(e, X, 440, T.slowOnes[1], 32, P.accent, 'start'); }); faded(e, seg(s, 9.6, 10.1), () => { say(e, X, 520, T.through[0], 32, dark(P.extra), 'start'); say(e, X, 560, T.through[1], 32, dark(P.extra), 'start'); }); faded(e, seg(s, 14, 14.5), () => { say(e, X, 640, T.both[0], 32, P.main, 'start'); say(e, X, 680, T.both[1], 32, P.main, 'start'); }); faded(e, seg(s, 17, 17.5), () => say(e, 170, 916, T.wait, 34, P.ink, 'start')); return { E0, pass: passes(E0) };
}
