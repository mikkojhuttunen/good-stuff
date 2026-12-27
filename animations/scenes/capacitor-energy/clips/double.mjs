// Twice the voltage, four times the energy: the large triangle holds four small ones.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { CAP, energy } from '../../../engine/physics/capenergy.mjs';
import { qu, shape, dash } from '../draw.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.6, 7.6, 10.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, u = eio(seg(s, 0.9, 2)), U = 4.5 + 4.5 * u, g = qu(e, { x: 200, w: 700, h: 470, qt: [0, 6.75, 13.5], ut: [0, 4.5, 9] }), p = (q, v) => g.tf([q, v]), tile = P.lens || P.accent, four = seg(s, 3.2, 3.7);
  add(shape(e, [p(0, 0), p(1.5 * U, 0), p(1.5 * U, U)], tile, 0.8)); faded(e, four, () => { for (const [a, b, c] of [[[0, 0], [6.75, 0], [6.75, 4.5]], [[6.75, 0], [13.5, 0], [13.5, 4.5]], [[6.75, 4.5], [13.5, 4.5], [13.5, 9]], [[6.75, 0], [6.75, 4.5], [13.5, 4.5]]]) add(shape(e, [p(...a), p(...b), p(...c)], tile, 0.2, P.ink)); [[4.6, 1.2], [11.4, 1.2], [11.4, 5.7], [8.9, 2.8]].forEach((c, i) => { const q = p(...c); say(e, q[0] / k, q[1] / k + 14, String(i + 1), 40, P.ink); }); });
  add(g.axes, curve([[0, 0], [14.4, 9.6]], g.tf, P.main, 5, k)); say(e, 550, 940, 'U = ' + fmt(U, 1) + ' V,  E = ' + fmt(energy(CAP.C, U) * 1e3, 2) + ' mJ', 42, P.main);
  const on = seg(s, 5.4, 6); faded(e, on, () => { const h = plot(P, o, { x: 1160 * k, y: 330 * k, w: 600 * k, h: 440 * k, xlim: [0, 10.5], ylim: [0, 135], xlabel: T.uAxis, ylabel: T.eAxis, k, ticks: { x: [0, 4.5, 9].map(v => [v, fmt(v, v % 1 ? 1 : 0)]), y: [0, 15, 60, 120].map(v => [v, String(v)]) } }), par = (C, end) => Array.from({ length: 61 }, (_, i) => (end * i) / 60).map(v => [v, energy(C, v) * 1e3]); add(h.axes, curve(par(CAP.C, Math.max(0.01, 10 * eio(seg(s, 5.6, 7)))), h.tf, P.main, 6, k)); if (s > 6.6) for (const v of [4.5, 9]) add(dot(h.tf([v, energy(CAP.C, v) * 1e3]), P.main, k, 13), dotted([h.tf([v, 0]), h.tf([v, energy(CAP.C, v) * 1e3]), h.tf([0, energy(CAP.C, v) * 1e3])], P.ink, k, 3));
    faded(e, seg(s, 6.6, 7.1), () => { const a = h.tf([6.75, 0]), b = h.tf([0.75, 37]); say(e, a[0] / k, a[1] / k - 14, '× 2', 36, P.accent); say(e, b[0] / k, b[1] / k + 12, '× 4', 36, P.main); });
    faded(e, seg(s, 8.6, 9.2), () => { add(curve(par(2 * CAP.C, 9.2), h.tf, dark(P.extra), 6, k, dash(k, 16, 9)), dot(h.tf([9, energy(2 * CAP.C, 9) * 1e3]), dark(P.extra), k, 13)); const q = h.tf([9, 121.5]); say(e, q[0] / k - 34, q[1] / k + 6, T.twiceC, 30, dark(P.extra), 'end'); }); say(e, 1460, 915, 'E = ½ C U²', 48, P.ink); }); return { U, E: energy(CAP.C, U), ratio: energy(CAP.C, 9) / energy(CAP.C, 4.5) };
}
