// The battery gives Q U, the capacitor keeps half. The other half warms the resistor, whatever its size.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { area } from '../../../engine/board.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { CAP, energy, heatPower } from '../../../engine/physics/capenergy.mjs';
import { qu, shape, hatch, dash } from '../draw.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0.8, 2.8, 5, 8, 11.2];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = qu(e, { x: 200, w: 700, h: 470 }), p = (q, v) => g.tf([q, v]), W = energy(CAP.C, CAP.E) * 1e3, a = eio(seg(s, 0, 0.7)), kept = seg(s, 1.7, 2.2), lost = seg(s, 3.8, 4.3);
  if (a > 0.01) add(shape(e, [p(0, 0), p(13.5 * a, 0), p(13.5 * a, 9), p(0, 9)], P.extra, 0.18, dark(P.extra))); faded(e, kept, () => { add(shape(e, [p(0, 0), p(13.5, 0), p(13.5, 9)], P.lens || P.accent, 0.9)); const q = p(9.2, 2.2); say(e, q[0] / k, q[1] / k, T.kept, 32, P.accent); say(e, q[0] / k, q[1] / k + 44, fmt(W, 2) + ' mJ', 36, P.accent); }); faded(e, lost, () => { add(shape(e, [p(0, 0), p(0, 9), p(13.5, 9)], P.main, 0.18), hatch(e, g.tf, x => (x * 9) / 13.5, () => 9, 0, 13.5, P.main)); const q = p(3.7, 6.7); add('<rect x="' + (q[0] - 125 * k).toFixed(1) + '" y="' + (q[1] - 40 * k).toFixed(1) + '" width="' + 250 * k + '" height="' + 100 * k + '" rx="' + 12 * k + '" fill="' + P.ground + '" fill-opacity=".85"/>'); say(e, q[0] / k, q[1] / k, T.heat, 32, P.main); say(e, q[0] / k, q[1] / k + 44, fmt(W, 2) + ' mJ', 36, P.main); });
  add(g.axes); faded(e, kept, () => add(curve([[0, 0], [13.5, 9]], g.tf, P.main, 6, k))); say(e, 550, 940, T.battery + ' Q U = ' + fmt(2 * W, 1) + ' mJ', 40, dark(P.extra));
  const on = seg(s, 5.8, 6.4); faded(e, on, () => { const h = plot(P, o, { x: 1160 * k, y: 330 * k, w: 600 * k, h: 440 * k, xlim: [0, 6], ylim: [0, 95], xlabel: T.time, ylabel: T.power, k, ticks: { x: [0, 2, 4, 6].map(v => [v, String(v)]), y: [0, 40, 80].map(v => [v, String(v)]) } }), f = R => t => heatPower(t, { ...CAP, R }) * 1e3, end = Math.max(0.01, 6 * eio(seg(s, 6.2, 7.6))), pts = (R, z) => Array.from({ length: 61 }, (_, i) => (z * i) / 60).map(t => [t, f(R)(t)]); add(area(P, { tf: h.tf, f: f(1000), a: 0, b: end, k }), h.axes, curve(pts(1000, end), h.tf, P.main, 6, k)); say(e, 1310, 455, '1 kΩ', 34, P.main, 'start');
    faded(e, seg(s, 9, 9.5), () => { add(hatch(e, h.tf, () => 0, f(2000), 0, 6, dark(P.extra), 40), curve(pts(2000, 6), h.tf, dark(P.extra), 6, k, dash(k, 16, 9))); say(e, 1480, 640, '2 kΩ', 34, dark(P.extra), 'start'); }); say(e, 1460, 905, s < 9.2 ? T.oneArea : T.areas, 34, P.ink); say(e, 1460, 950, fmt(W, 2) + ' mJ', 40, P.main); }); return { battery: 2 * W, kept: W };
}
