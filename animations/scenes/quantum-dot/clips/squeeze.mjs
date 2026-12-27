// Half the box, four times the energy.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { boxLevel, boxWave } from '../../../engine/physics/quantum.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, L = 2 - eio(seg(s, 4.4, 6)) - 0.5 * eio(seg(s, 13, 14.4)), w = 250 * L, cx = 400, E = boxLevel(1, L), y = 560; for (const q of [-1, 1]) add('<path d="M' + (cx + (q * w) / 2) * k + ' ' + 400 * k + 'V' + 680 * k + '" stroke="' + P.ink + '" stroke-width="' + 12 * k + '" stroke-linecap="round"/>'); add(curve(Array.from({ length: 61 }, (_, i) => [i / 60, boxWave(1, i / 60)]), ([u, v]) => [(cx - w / 2 + w * u) * k, (y - 90 * v * (Number.isInteger(e.o.key) ? 1 : Math.cos(3 * (s - 6.8)))) * k], P.accent, 8, k)); say(e, cx, 750, 'L = ' + fmt(L, 1) + ' nm', 40, P.ink);
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.squeeze, 800, 440); faded(e, seg(s, 3.9, 4.4), () => { const g = plot(P, o, { x: 900 * k, y: 330 * k, w: 480 * k, h: 420 * k, xlim: [0, 2.2], ylim: [0, 1.7], xlabel: T.length, ylabel: T.energy, k, ticks: { x: [0, 0.5, 1, 1.5, 2].map(v => [v, fmt(v, v % 1 ? 1 : 0)]), y: [0, 0.5, 1, 1.5].map(v => [v, fmt(v, v % 1 ? 1 : 0)]) } }), p = l => g.tf([l, boxLevel(1, l)]); add(g.axes); const n = Math.max(2, Math.round((2 - L) * 60)); if (L < 1.99) add(curve(Array.from({ length: n + 1 }, (_, i) => { const l = 2 - ((2 - L) * i) / n; return [l, boxLevel(1, l)]; }), g.tf, P.accent, 6, k)); for (const l of [2, 1, 0.5]) if (L <= l + 0.001) add(dot(p(l), P.main, k, 13)); add(dot(p(L), P.main, k, 13)); });
  faded(e, seg(s, 3.9, 4.4), () => say(e, cx, 330, 'E = ' + fmt(E, 2) + ' eV', 46, P.main)); faded(e, seg(s, 8.8, 9.4), () => say(e, 120, 890, T.formula, 36, dark(P.extra), 'start')); faded(e, seg(s, 17, 17.5), () => say(e, 120, 944, T.price, 32, P.accent, 'start')); return { L, E, times: boxLevel(1, 1) / boxLevel(1, 2) };
}
