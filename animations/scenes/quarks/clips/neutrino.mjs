// The electron gets a different share of the energy each time: something unseen takes the rest.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { decays, spectrum, Q as FREE } from '../../../engine/physics/particles.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const ALL = decays(3000), BINS = 16, W = 400, X = 150;
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = s < 8.6 ? 8 : 8 + Math.round(2992 * seg(s, 8.8, 10.8)), rest = seg(s, 13, 14); { const w0 = seg(s, 0.4, 0.8) * (1 - seg(s, 3.6, 4)); faded(e, w0, () => { add('<rect x="' + X * k + '" y="' + 400 * k + '" width="' + W * k + '" height="' + 60 * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-dasharray="' + 10 * k + ' ' + 8 * k + '"/>'); say(e, X + W / 2, 444, '?', 48, P.ink); say(e, X + W / 2, 505, fmt(FREE, 2) + ' MeV', 36, P.main); }); }
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.neutrino, 700, 420);
  faded(e, seg(s, 3.9, 4.3), () => { for (let i = 0; i < 8; i++) { const u = eio(seg(s, 4.4 + 0.22 * i, 4.9 + 0.22 * i)), y = 385 + 48 * i, w = (W * ALL[i]) / FREE; if (!u) continue; add('<rect x="' + X * k + '" y="' + y * k + '" width="' + w * u * k + '" height="' + 32 * k + '" fill="' + P.accent + '" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '"/>'); if (rest) add('<rect x="' + (X + w) * k + '" y="' + y * k + '" width="' + (W - w) * rest * k + '" height="' + 32 * k + '" fill="' + P.extra + '" fill-opacity=".45" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '" stroke-dasharray="' + 8 * k + ' ' + 6 * k + '"/>'); } add(dotted([[(X + W) * k, 365 * k], [(X + W) * k, 770 * k]], P.main, k, 6)); say(e, X + W, 345, fmt(FREE, 2) + ' MeV', 34, P.main); say(e, X, 345, T.electron, 32, P.accent, 'start'); });
  faded(e, rest, () => say(e, X, 815, T.dashed, 32, dark(P.extra), 'start')); faded(e, seg(s, 8.4, 8.9), () => { const g = plot(P, o, { x: 800 * k, y: 370 * k, w: 570 * k, h: 370 * k, xlim: [0, 0.85], ylim: [0, 1.15], xlabel: T.energyOf, ylabel: T.howOften, k, ticks: { x: [0, 0.2, 0.4, 0.6, 0.8].map(v => [v, fmt(v, v ? 1 : 0)]), y: [] } }), c = Array(BINS).fill(0); ALL.slice(0, n).forEach(v => c[Math.min(BINS - 1, Math.floor((v / FREE) * BINS))]++); const mean = Array.from({ length: 400 }, (_, i) => spectrum((FREE * (i + 0.5)) / 400)).reduce((a, b) => a + b, 0) / 400; c.forEach((v, i) => { if (!v) return; const h = Math.min(1.12, ((v / n) * BINS) * mean), a = g.tf([(FREE * i) / BINS, h]), b = g.tf([(FREE * (i + 1)) / BINS, 0]); add('<rect x="' + a[0].toFixed(1) + '" y="' + a[1].toFixed(1) + '" width="' + (b[0] - a[0] - 2 * k).toFixed(1) + '" height="' + (b[1] - a[1]).toFixed(1) + '" fill="' + P.accent + '" fill-opacity=".45"/>'); }); add(g.axes, dotted([g.tf([FREE, 0]), g.tf([FREE, 1.1])], P.main, k, 6)); if (n === 3000) add(curve(Array.from({ length: 81 }, (_, i) => [(FREE * i) / 80, spectrum((FREE * i) / 80)]), g.tf, P.accent, 6, k)); });
  faded(e, seg(s, 17, 17.6), () => say(e, 120, 910, T.history, 36, P.main, 'start')); return { free: FREE, n };
}
