// Mains voltage: the peak is 325 V, and 230 V is the direct voltage that gives the same mean power.
import { r1, poly, seg } from '../../../engine/core.mjs';
import { curve } from '../../../engine/plot.mjs';
import { drawPart } from '../../../engine/circuit.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { mains, MAINS, PEAK, NBS, W } from '../setup.mjs';
import { pair, trace, say, DASH } from '../draw.mjs';

export const spec = { dur: 15, t0: 3.5, slow: 0.005 };
const END = 0.04; export const keys = [0, 0.005, 0.01, END, 0.052];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s, 0, END), m = mains(t), ms = f => q => f(mains(q / 1000)), lev = seg(s, 0.0415, 0.044), fill = seg(s, 0.045, 0.048), sm = m.u;
  const g = pair(e, { end: 40, xticks: [0, 10, 20, 30, 40], xlabel: T.ms, top: { lim: [-380, 380], ticks: [-325, 0, 325], label: T.volt }, low: { lim: [0, 2200], ticks: [0, 1000, 2000], label: T.power } }), level = (tf, v, c) => curve([[0, v], [40, v]], tf, c, 5, k, DASH(k));
  // The parts of the power above the mean fill the hollows below it.
  if (fill > 0) { const cut = (lo, hi) => { let d = ''; for (let n = 0; n < 4; n++) { const pts = Array.from({ length: 41 }, (_, i) => n * 10 + 2.5 + i / 8 + (lo ? 5 : 0)).filter(q => q <= 40), y = q => ms(x => x.p)(q); d += '<path d="' + poly([[pts[0], 1000], ...pts.map(q => [q, y(q)]), [pts.at(-1), 1000]].map(g.v.tf)) + 'Z" fill="' + (lo ? P.accent : P.main) + '" fill-opacity="' + (lo ? 0.2 : 0.35) + '"/>'; } if (lo) d += '<path d="' + poly([[0, 1000], ...Array.from({ length: 21 }, (_, i) => [i / 8, ms(x => x.p)(i / 8)]), [2.5, 1000]].map(g.v.tf)) + 'Z" fill="' + P.accent + '" fill-opacity=".2"/>'; return d; }; add('<g opacity="' + r1(fill * 10) / 10 + '">' + cut(false) + cut(true) + '</g>'); }
  trace(e, g.f.tf, ms(x => x.u), t * 1000, P.main, { step: 0.15, mark: P.extra }); trace(e, g.v.tf, ms(x => x.p), t * 1000, P.accent, { step: 0.15, mark: P.extra });
  if (lev > 0) add('<g opacity="' + r1(lev * 10) / 10 + '">' + level(g.f.tf, MAINS.U, P.extra) + level(g.v.tf, MAINS.P, P.extra) + '</g>');
  // A generator and a load.
  const L = 330, R = 730, a = 330, b = 640, w = '<path d="M' + [[L, a], [R, a], [R, b], [L, b]].map(p => p.map(v => r1(v * k)).join(' ')).join('L') + 'Z" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>';
  add(w, drawPart(P, o, 'generator', { x: L * k, y: 485 * k, k: k * 1.7, turn: 0, lead: 0 }), drawPart(P, o, 'resistor', { x: R * k, y: 485 * k, k: k * 1.5, turn: 90, lead: 0 }), [-42, 0, 42].map(d => vector((R + 42) * k, (485 + d) * k, (R + 42 + (150 * m.p) / 2000) * k, (485 + d) * k, { color: P.extra, k, width: 7 })).join('')); say(e, R, 690, T.heater, 34, P.ink); say(e, L - 80, 495, '50 Hz', 34, P.ink, 'end');
  add('<g opacity="' + r1(lev * 10) / 10 + '">'); say(e, 1768, 290 + 110 * (1 - 230 / 380) + 10, '230 V', 30, dark(P.extra), 'start'); add('</g>');
  // The bridge from the slow loop of the other clips: 50 turns a second is 200 times faster.
  if (t < 1e-5) { say(e, 530, 780, T.bridge[0], 32, P.ink); say(e, 530, 835, T.bridge[1], 40, P.main); say(e, 530, 895, T.bridge[2], 32, P.ink); }
  else if (lev === 0) { say(e, L, 780, T.now, 32, P.ink); say(e, L, 840, (sm < -0.5 ? '−' : '') + fmt(Math.abs(sm), 0) + ' V', 48, P.main); say(e, R, 780, T.pnow, 32, P.ink); say(e, R, 840, fmt(m.p, 0) + ' W', 48, P.accent); }
  else { add('<g opacity="' + r1(lev * 10) / 10 + '">'); say(e, 530, 790, T.effective, 32, P.ink); say(e, 530, 860, '325 V / √2 = 230 V', 56, dark(P.extra)); say(e, 530, 920, T.same, 32, dark(P.extra)); add('</g>'); }
  return { u: m.u, p: m.p, peak: PEAK, bridge: 200 * NBS * W };
}
