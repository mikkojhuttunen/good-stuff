// No free energy: voltage up, current down. The rectangle of current and voltage keeps its area.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { bench, U1, N1 } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.8, 7.4, 11.4]; const PW = 12;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 6 ? 1200 : 300, U = (U1 * n) / N1, I = PW / U, out = seg(s, 3.6, 4); bench(e, { n2: n / 100, phi: 0.9 * Math.sin(s * 3), load: 1 }); say(e, 330, 800, N1 + ' ' + T.turnsWord, 34, P.accent); say(e, 715, 800, n + ' ' + T.turnsWord, 34, dark(P.extra)); say(e, 160, 700, U1 + ' V', 42, P.accent); faded(e, seg(s, 1.2, 1.6), () => say(e, 160, 755, fmt(PW / U1, 0) + ' A', 42, P.accent)); say(e, 905, 700, fmt(U, 0) + ' V', 42, dark(P.extra)); faded(e, out, () => say(e, 905, 755, fmt(I, 0) + ' A', 42, dark(P.extra))); if (s < 3.6) say(e, 905, 755, '?', 42, dark(P.extra)); faded(e, out, () => say(e, 520, 885, '6 V × 2 A = ' + fmt(U, 0) + ' V × ' + fmt(I, 0) + ' A = 12 W', 40, P.main));
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 5], ylim: [0, 14], xlabel: T.current, ylabel: T.voltage, k, ticks: { x: [0, 1, 2, 4].map(v => [v, String(v)]), y: [0, 3, 6, 12].map(v => [v, String(v)]) } }), rect = (i, u, c, op, d = '') => { const [x0, y0] = g.tf([0, 0]), [x1, y1] = g.tf([i, u]); add('<rect x="' + x0 + '" y="' + y1 + '" width="' + (x1 - x0) + '" height="' + (y0 - y1) + '" fill="' + c + '" fill-opacity="' + op + '" stroke="' + c + '" stroke-width="' + 5 * k + '"' + d + '/>'); }; faded(e, seg(s, 1.2, 1.6), () => rect(PW / U1, U1, P.accent, 0.35)); faded(e, out, () => rect(I, U, P.extra, 0.35, ' stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); add(g.axes); faded(e, seg(s, 8.8, 9.2), () => { add(curve(Array.from({ length: 60 }, (_, i) => 0.87 + i * 0.069).map(q => [q, PW / q]), g.tf, P.main, 6, k)); say(e, 1460, 915, 'U₁ I₁ = U₂ I₂', 48, P.main); }); faded(e, seg(s, 1.6, 2), () => say(e, 1700, 400, T.area, 32, P.ink, 'end')); return { U, I, P: U * I };
}
