// A 20 cm coil: in the middle the magnet moves and the voltage is zero. The voltage depends only on the ends of the coil.
import { anchoredLabel, seg, r1 } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { runLong, peakByLength, peakAt, LONG, END_LONG, COIL } from '../setup.mjs';
import { rig } from '../draw.mjs';

export const spec = { dur: 15, t0: 0.5, slow: 1 };
const RISE = runLong().rise.t, MID = 4.8;
export const keys = [0, RISE, MID, 10.9, 13.2];

export function draw(e) {
  const { o, P, k, T, s, add } = e, R = runLong(), t = e.clamp(s, 0, END_LONG), m = R.at(t), form = seg(s, 10.1, 10.6), swap = seg(s, 11.6, 12.4), L = (x, y, str, z, c, a = 'middle') => add(anchoredLabel(P, o, x * k, y * k, str, z, c, a)), minus = v => String(v).replace('-', '−').replace('.', o.lang === 'fi' ? ',' : '.'), fade = (v, f) => { if (v > 0) { add('<g opacity="' + Math.round(v * 100) / 100 + '">'); f(); add('</g>'); } };
  add(rig(e, { x: 520, y: 430, px: 17, m, shape: { l: LONG.l, turns: 14 }, lines: false, peak: -R.rise.u }).svg);
  const x0 = 520 - LONG.l * 850, x1 = 520 + LONG.l * 850; L(x0, 345, T.first, 32, P.accent); L(x1, 345, T.lastEnd, 32, e.dark(P.extra)); L(520, 560, T.length20, 32, P.ink);
  const box = { x: 1110 * k, w: 640 * k, h: 220 * k, k }, past = f => [...R.rows.filter(r => r.t < t).map(r => [r.t, f(r)]), [t, f(m)]], tx = f => [0, 2, 4, 6, 8, 10].map(q => [q, f ? String(q) : '']), dash = 'stroke-dasharray="' + 2 * k + ' ' + 13 * k + '"';
  const g = plot(P, o, { ...box, y: 290 * k, xlim: [0, END_LONG], ylim: [-36, 36], ylabel: T.volt, ticks: { x: tx(0), y: [[-30, '−30'], [0, '0'], [30, '30']] } }); add(g.axes, dotted([g.tf([0, 0]), g.tf([END_LONG, 0])], P.ink, k, 2)); if (t > 0.05) add(curve(past(r => r.u * 1000), g.tf, P.main, 5, k)); add(dot(g.tf([t, m.u * 1000]), P.main, k));
  fade(1 - Math.min(1, swap * 2), () => {
    const G = plot(P, o, { ...box, y: 640 * k, xlim: [0, END_LONG], ylim: [0, 0.42], xlabel: T.time, ylabel: T.endFlux, ticks: { x: tx(1), y: [[0, '0'], [0.2, minus(0.2)], [0.4, minus(0.4)]] } }); add(G.axes); if (t > 0.05) add(curve(past(r => r.a * 1000), G.tf, P.accent, 5, k), curve(past(r => r.b * 1000), G.tf, P.extra, 5, k, dash));
    add(dot(G.tf([t, m.a * 1000]), P.accent, k), dot(G.tf([t, m.b * 1000]), P.extra, k)); if (t > 3.2) { const p = G.tf([2.1, 0.4]); add(anchoredLabel(P, o, p[0], p[1], T.first, 30, P.accent, 'middle')); } if (t > 7.4) { const p = G.tf([8.6, 0.33]); add(anchoredLabel(P, o, p[0], p[1], T.lastEnd, 30, e.dark(P.extra), 'middle')); }
  });
  fade(Math.max(0, swap * 2 - 1), () => {
    const G = plot(P, o, { ...box, y: 640 * k, xlim: [0, 30], ylim: [0, 125], xlabel: T.len, ylabel: T.peakV, ticks: { x: [0, 10, 20, 30].map(q => [q, String(q)]), y: [[0, '0'], [50, '50'], [100, '100']] } }), top = peakByLength()[0][1]; add(G.axes, curve([[0, top], [30, top]], G.tf, P.extra, 5, k, dash), curve(peakByLength(), G.tf, P.main, 5, k));
    for (const l of [COIL.l * 100, LONG.l * 100]) { const v = peakAt(l / 100) * 1000, p = G.tf([l, v]); add(dot(p, P.main, k), anchoredLabel(P, o, p[0] + 18 * k, p[1] - 14 * k, e.fmt(v, 0) + ' mV', 30, P.main, 'start')); } const p = G.tf([30, top]); add(anchoredLabel(P, o, p[0], p[1] + 38 * k, 'u = −N ΔΦ/Δt', 30, e.dark(P.extra), 'end'));
  });
  if (form === 0) { L(300, 740, T.move, 32, P.accent); L(300, 800, e.fmt(m.v * 100, 0) + ' cm/s', 44, P.accent); L(740, 740, T.voltage, 32, P.main); L(740, 800, minus(e.fmt(m.u * 1000, 0)) + ' mV', 44, P.main); }
  else fade(form, () => { L(520, 730, T.general, 32, P.ink); L(520, 800, 'u = −(N/l) v (' + T.phiA + ' − ' + T.phiB + ')', 48, P.main); L(520, 870, T.fromIntegral, 30, P.ink); });
  return { v: m.v, u: m.u * 1000, a: m.a, b: m.b, rise: -R.rise.u * 1000 };
}
