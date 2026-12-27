// Why the 7 cm coil gives 66 mV and not 105 mV: its turns peak at different times, and the voltages are added turn by turn.
import { anchoredLabel, seg, r1 } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { run, turnVoltage, FLAT, COIL } from '../setup.mjs';
import { rig } from '../draw.mjs';

export const spec = { dur: 9.5, t0: 0.5, slow: 1 };
const R = run('slow'), F = run('slow', FLAT), END = 6, SHOWN = 5, place = i => COIL.l * ((i + 0.5) / SHOWN - 0.5);
const TS = Array.from({ length: 121 }, (_, i) => i * 0.05), TURNS = Array.from({ length: SHOWN }, (_, i) => TS.map(t => [t, turnVoltage(place(i), t) * 1000])), PEAK = TURNS.map(c => c.reduce((a, b) => (b[1] < a[1] ? b : a)));
export const keys = [0, PEAK[0][0], R.rise.t, END, 8];

// The kit font has no capital sigma, so the sum sign is drawn.
const SIGMA = (P, k, x, y) => '<path d="M' + [[22, -22], [22, -30], [-20, -30], [6, 0], [-20, 30], [22, 30], [22, 22]].map(q => r1((x + q[0]) * k) + ' ' + r1((y + q[1]) * k)).join('L') + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(5.5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>';

export function draw(e) {
  const { o, P, k, T, s, add } = e, t = e.clamp(s, 0, END), m = R.at(t), last = seg(s, 6.3, 6.9), L = (x, y, str, z, c, a = 'middle') => add(anchoredLabel(P, o, x * k, y * k, str, z, c, a)), minus = v => String(v).replace('-', '−').replace('.', o.lang === 'fi' ? ',' : '.');
  add(rig(e, { x: 520, y: 430, px: 26, m, shape: { l: COIL.l, turns: SHOWN }, lines: false }).svg);
  const pts = i => [...TURNS[i].filter(p => p[0] < t), [t, turnVoltage(place(i), t) * 1000]];
  for (let i = 0; i < SHOWN; i++) L(520 + place(i) * 2600, 315, String(i + 1), 34, P.accent);
  const box = { x: 1110 * k, w: 640 * k, h: 220 * k, xlim: [0, END], k }, tx = f => [0, 2, 4, 6].map(q => [q, f ? String(q) : '']);
  const g = plot(P, o, { ...box, y: 290 * k, ylim: [-0.52, 0.52], ylabel: T.perTurn, ticks: { x: tx(0), y: [[-0.3, minus(-0.3)], [0, '0'], [0.3, minus(0.3)]] } }), G = plot(P, o, { ...box, y: 640 * k, ylim: [-130, 130], xlabel: T.time, ylabel: T.sumOf, ticks: { x: tx(1), y: [[-100, '−100'], [0, '0'], [100, '100']] } });
  add(g.axes, G.axes, ...[g, G].map(q => dotted([q.tf([0, 0]), q.tf([END, 0])], P.ink, k, 2)));
  for (let i = 0; i < SHOWN; i++) { if (t > 0.03) add(curve(pts(i), g.tf, P.accent, 3.5, k)); if (t >= PEAK[i][0]) { const p = g.tf(PEAK[i]); add(anchoredLabel(P, o, p[0], p[1] + 32 * k, String(i + 1), 26, P.accent, 'middle')); } }
  // What the short formula N dPhi/dt would give (dotted), and what the coil gives.
  const past = q => [...q.rows.filter(r => r.t < t).map(r => [r.t, r.u * 1000]), [t, q.at(t).u * 1000]];
  if (t > 0.03) add(curve(past(F), G.tf, P.extra, 5, k, 'stroke-dasharray="' + 2 * k + ' ' + 13 * k + '"'), curve(past(R), G.tf, P.main, 5, k)); add(dot(G.tf([t, m.u * 1000]), P.main, k));
  L(1770, 682, '105 mV', 30, e.dark(P.extra), 'start'); if (t >= R.rise.t) L(1770, 720, '66 mV', 30, P.main, 'start');
  if (last === 0) { L(520, 740, T.flat, 32, e.dark(P.extra)); L(520, 790, '300 × 0' + (o.lang === 'fi' ? ',' : '.') + '35 mV = 105 mV', 40, e.dark(P.extra)); L(520, 860, T.real, 32, P.main); L(520, 910, (t >= R.rise.t ? e.fmt(-R.rise.u * 1000, 0) + ' mV' : '?'), 44, P.main); }
  else { add('<g opacity="' + r1(last * 10) / 10 + '">'); L(405, 740, 'u = −', 64, P.main, 'end'); add(SIGMA(P, k, 445, 718)); L(485, 740, 'ΔΦi/Δt', 64, P.main, 'start'); L(520, 800, T.always, 32, P.main); L(520, 890, 'u = −N ΔΦ/Δt', 44, e.dark(P.extra)); L(520, 935, T.sameFlux, 32, e.dark(P.extra)); add('</g>'); }
  return { flat: -F.rise.u * 1000, u: -R.rise.u * 1000, first: PEAK[0], lastPeak: PEAK[SHOWN - 1] };
}
