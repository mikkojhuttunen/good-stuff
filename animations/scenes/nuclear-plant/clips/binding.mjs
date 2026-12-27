// Binding energy of one nucleon against the size of the nucleus: medium-sized nuclei are bound best.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { path } from '../../../engine/orbits.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { MASS, per, bound } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0.6, 2.8, 5.4, 7.8, 10.2]; const NAMES = Object.keys(MASS).filter(n => n !== 'U-238');

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 940 * k, h: 500 * k, xlim: [0, 245], ylim: [0, 9.6], xlabel: T.nucleons, ylabel: T.perN, k, ticks: { x: [0, 50, 100, 150, 200].map(v => [v, String(v)]), y: [0, 2, 4, 6, 8].map(v => [v, String(v)]) } }), at = n => g.tf([MASS[n][1], per(n)]), mark = (n, dx, dy, c, r = 15, a = 'middle') => { const q = at(n); add(dot(q, c, k, r)); say(e, q[0] / k + dx, q[1] / k + dy, n, 32, c, a); };
  add(g.axes, curve(NAMES.map(n => [MASS[n][1], per(n)]), g.tf, P.ink, 4, k)); for (const n of NAMES) add(dot(at(n), P.ink, k, 7));
  faded(e, seg(s, 1.4, 1.9), () => { mark('Fe-56', 0, -28, dark(P.extra)); add(dotted([g.tf([56, 0]), g.tf([56, per('Fe-56')])], dark(P.extra), k, 3)); });
  faded(e, seg(s, 3.4, 3.9), () => mark('U-235', 10, 56, P.main)); const u = eio(seg(s, 4, 5.2)); if (u > 0.05) for (const n of ['Ba-141', 'Kr-92']) { const b = at(n); if (u > 0.95) add(dot(b, P.accent, k, 13)); }
  faded(e, seg(s, 3.8, 4.3), () => { const z = plot(P, o, { x: 520 * k, y: 560 * k, w: 580 * k, h: 215 * k, xlim: [75, 245], ylim: [7.15, 8.8], ylabel: T.zoom, k, ticks: { x: [[100, '100'], [150, '150'], [200, '200']], y: [[7.5, fmt(7.5, 1)], [8, fmt(8, 1)], [8.5, fmt(8.5, 1)]] } }), pt = n => z.tf([MASS[n][1], per(n)]), a = pt('U-235'); add('<rect x="' + 445 * k + '" y="' + 500 * k + '" width="' + 685 * k + '" height="' + 318 * k + '" rx="' + 14 * k + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + 3 * k + '"/>', z.axes, curve(NAMES.filter(n => MASS[n][1] > 80).map(n => [MASS[n][1], per(n)]), z.tf, P.ink, 4, k));
    for (const [n, dy] of [['Ba-141', 48], ['Kr-92', -26]]) { const b = pt(n), q = v => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + (n === 'Kr-92' ? -1 : 1) * 42 * k * Math.sin(Math.PI * v)]; if (u > 0.05) { const m = Math.max(0.12, 0.95 * u); add(path(P, Array.from({ length: 25 }, (_, i) => q((m * i) / 24)).map(v => [v[0] / k, v[1] / k]), { k, width: 5, color: P.accent, dash: '12 8' })); const h0 = q(m - 0.1), h1 = q(m); add(vector(h0[0], h0[1], h1[0], h1[1], { color: P.accent, k, width: 5, o })); } if (u > 0.9) { add(dot(b, P.accent, k, 13)); say(e, b[0] / k + (n === 'Kr-92' ? 40 : -10), b[1] / k + dy, n, 30, P.accent); } } add(dot(a, P.main, k, 13)); say(e, a[0] / k - 8, a[1] / k + 38, 'U-235', 28, P.main); });
  faded(e, seg(s, 8.6, 9.1), () => { mark('He-4', 34, 12, dark(P.extra), 15, 'start'); mark('H-2', 34, 12, dark(P.extra), 15, 'start'); const a = at('H-2'), b = at('He-4'); add(vector(a[0], a[1], b[0], b[1], { color: dark(P.extra), k, width: 6, o, shorten: 14 * k })); });
  const X = 1230, row = (y, n, v, c, on) => faded(e, on, () => { say(e, X, y, n, 32, c, 'start'); say(e, 1810, y, v, 36, c, 'end'); }); say(e, X, 380, T.bindsWell, 32, P.ink, 'start'); row(470, 'Fe-56', fmt(per('Fe-56'), 1) + ' MeV', dark(P.extra), seg(s, 1.4, 1.9)); row(530, 'U-235', fmt(per('U-235'), 1) + ' MeV', P.main, seg(s, 3.4, 3.9)); row(590, 'Ba-141', fmt(per('Ba-141'), 1) + ' MeV', P.accent, seg(s, 4.8, 5.3)); row(650, 'Kr-92', fmt(per('Kr-92'), 1) + ' MeV', P.accent, seg(s, 4.8, 5.3));
  const gain = bound('Ba-141') + bound('Kr-92') - bound('U-235'); faded(e, seg(s, 6.2, 6.8), () => { say(e, X, 755, T.whole, 32, P.ink, 'start'); say(e, 1810, 815, fmt(bound('Ba-141') + bound('Kr-92'), 0) + ' − ' + fmt(bound('U-235'), 0) + ' = ' + fmt(gain, 0) + ' MeV', 42, P.main, 'end'); }); return { gain, iron: per('Fe-56'), uranium: per('U-235') };
}
