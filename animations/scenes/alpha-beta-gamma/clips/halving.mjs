// Gamma rays have no range: each layer takes the same share.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { gamma, plate } from '../../../engine/shields.mjs';
import { half, CAESIUM } from '../../../engine/physics/shields.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8, 11.8]; const H = half('lead', CAESIUM), W = 104, X = i => 330 + 190 * i, OTHERS = ['lead', 'aluminium', 'tissue'].map(m => half(m, CAESIUM));

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 1.2 ? 0 : s < 3.6 ? 1 : 4, on = i => (i === 0 ? seg(s, 1.2, 1.6) : seg(s, 3.6 + 0.4 * (i - 1), 4 + 0.4 * (i - 1))), layers = [0, 1, 2, 3]; for (let j = 0; j < 16; j++) { const y = 316 + 27 * j; let stop = 1010; layers.forEach(i => { if (on(i) > 0 && stop > X(i) && j % 2 ** (i + 1) >= 2 ** i) stop = Math.min(stop, X(i) + 8 + ((j * 7) % 5) * 9); }); add('<path d="M' + 130 * k + ' ' + y * k + 'H' + stop * k + '" stroke="' + dark(P.extra) + '" stroke-width="' + 5 * k + '" stroke-dasharray="' + 16 * k + ' ' + 7 * k + '" stroke-dashoffset="' + -((s * 70) % 23) * k + '"/>'); }
  layers.forEach(i => faded(e, on(i) * 0.62, () => plate(e, { x: X(i) + W / 2, y: 520, w: W, h: 470, kind: 'lead' }))); say(e, 190, 800, '16', 44, P.main); layers.forEach(i => faded(e, on(i), () => say(e, X(i) + W + 42, 800, String(16 / 2 ** (i + 1)), 44, P.main))); faded(e, on(0), () => say(e, 520, 275, T.layer + ' ' + fmt(10 * H, 1) + ' mm ' + T.ofLead, 34, P.ink));
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 4], ylim: [0, 105], xlabel: T.leadCm, ylabel: T.throughP, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [0, 25, 50, 100].map(v => [v, String(v)]) } }), u = seg(s, 6, 7.4); add(g.axes); if (u > 0) add(curve(Array.from({ length: 81 }, (_, i) => (4 * u * i) / 80).map(q => [q, 100 * 2 ** (-q / H)]), g.tf, P.main, 6, k)); [0, 1, 2, 3, 4].forEach(i => { if (i === 0 ? s > 0.6 : on(i - 1) >= 1) add(dot(g.tf([i * H, 100 / 2 ** i]), P.main, k, 14)); }); faded(e, seg(s, 9, 9.4), () => { say(e, 1440, 390, T.halfLayer, 34, P.ink, 'start'); T.mats.forEach((m, i) => { say(e, 1440, 450 + 56 * i, m, 34, P.ink, 'start'); say(e, 1800, 450 + 56 * i, fmt(OTHERS[i], i ? 1 : 2) + ' cm', 36, P.accent, 'end'); }); say(e, 1460, 915, T.never, 38, P.main); }); return { H, others: OTHERS, ten: 1 / 1024 };
}
