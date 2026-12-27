// Beyond the core course: the old theory failed at short waves, and quanta mended it.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { rainbow } from '../../../engine/radiator.mjs';
import { spectral, classical, photon, KB, wien } from '../../../engine/physics/thermal.mjs';
import { SUN, range } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [1.8, 4.4, 7, 9.6, 12.6]; const M = 1e6, kT = KB * SUN, L = [2, 0.5, 0.2];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 780 * k, h: 480 * k, xlim: [0, 3], ylim: [0, 110], xlabel: T.micron, ylabel: T.densityM, k, ticks: { x: [0, 1, 2, 3].map(v => [v, String(v)]), y: [0, 50, 100].map(v => [v, String(v)]) } }); rainbow(e, g.tf, { y0: 0, y1: 110 }); add(g.axes);
  const to = 3 - 1.3 * seg(s, 0.4, 1.4) - 1.7 * seg(s, 2.4, 3.6), old = range(Math.max(to, 0.1), 3, 300).map(l => [l, classical(l, SUN) / M]).filter(q => q[1] < 110); if (old.length > 1) add(curve(old, g.tf, P.accent, 6, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); faded(e, seg(s, 0.8, 1.2), () => say(e, 960, 390, T.old, 36, P.accent, 'end')); const u = seg(s, 5, 6.2); if (u > 0) add(curve(range(3 - 2.88 * u, 3, 200).map(l => [l, spectral(l, SUN) / M]), g.tf, P.main, 7, k)); faded(e, seg(s, 5.6, 6), () => say(e, 960, 450, T.measured, 36, P.main, 'end'));
  faded(e, seg(s, 7.6, 8), () => { say(e, 1150, 320, T.packet, 40, P.ink, 'start'); say(e, 1150, 385, T.typical + ' ' + fmt(kT, 1) + ' eV', 36, P.ink, 'start'); L.forEach((l, i) => { const y = 480 + 90 * i, E = photon(l), w = 60 * E; say(e, 1150, y + 14, fmt(l, 1) + ' µm', 36, P.ink, 'start'); add('<rect x="' + 1320 * k + '" y="' + (y - 24) * k + '" width="' + w * k + '" height="' + 48 * k + '" fill="' + P.extra + '" fill-opacity=".75" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, 1320 + w + 16, y + 14, fmt(E, 1) + ' eV', 36, dark(P.extra), 'start'); }); add(dotted([[(1320 + 60 * kT) * k, 440 * k], [(1320 + 60 * kT) * k, 700 * k]], P.main, k, 6)); say(e, 1150, 755, T.dear, 36, P.main, 'start'); }); faded(e, seg(s, 10.4, 10.8), () => { say(e, 1150, 840, T.cosmos, 34, P.ink, 'start'); say(e, 1150, 895, T.cosmos2, 34, P.ink, 'start'); }); return { kT, E: L.map(photon), ratio: L.map(l => classical(l, SUN) / spectral(l, SUN)), cmb: wien(2.725) / 1000 };
}
