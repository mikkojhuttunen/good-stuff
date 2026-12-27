// Why a reactor can be controlled: a few late neutrons make it slow, and warming holds it back. The same equation as in decay.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { path } from '../../../engine/orbits.mjs';
import { neutron } from '../../../engine/nuclei.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { kinetics, prompt, DELAYED, BETA } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0.4, 3, 6, 8.8, 11.6]; const RHO = 0.001; let runs = null; const get = () => (runs ??= { free: kinetics({ rho: RHO }), held: kinetics({ rho: RHO, feedback: RHO }) });

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, r = get(), twice = r.free.when(2), two = (DELAYED.life * Math.LN2) / RHO, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 820 * k, h: 460 * k, xlim: [0, 60], ylim: [0, 6], xlabel: T.seconds, ylabel: T.power, k, ticks: { x: [0, 10, 20, 30, 40, 50, 60].map(v => [v, String(v)]), y: [0, 1, 2, 3, 4, 5].map(v => [v, String(v)]) } }), line = (f, end, c, d) => { if (end > 0.01) add(curve(Array.from({ length: 101 }, (_, i) => (end * i) / 100).map(t => [t, f(t)]), g.tf, c, 6, k, d ? 'stroke-dasharray="' + d.split(' ').map(v => v * k).join(' ') + '"' : '')); };
  add(g.axes); const fast = (Math.log(6) * DELAYED.life) / RHO; faded(e, seg(s, 1.4, 1.8), () => { line(t => prompt(RHO, t), fast * eio(seg(s, 1.5, 2.2)), P.main, '16 9'); }); faded(e, seg(s, 2, 2.4), () => say(e, 232, 372, T.without, 32, P.main, 'start'));
  const a = 60 * eio(seg(s, 3.7, 5.4)); line(t => r.free.at(t), a, P.accent); faded(e, seg(s, 5.2, 5.6), () => say(e, 800, 455, T.withLate, 32, P.accent, 'end')); const b = 60 * eio(seg(s, 6.7, 8.2)); line(t => r.held.at(t), b, dark(P.extra), '3 11'); faded(e, seg(s, 8, 8.4), () => say(e, 1010, 735, T.withWarm, 32, dark(P.extra), 'end'));
  const X = 1130; say(e, X, 370, T.of1000, 32, P.ink, 'start'); for (let i = 0; i < 100; i++) add(neutron(P, { x: X + 14 + (i % 25) * 26, y: 405 + Math.floor(i / 25) * 26, k, r: 9, color: null, op: 0.55 })); const late = Math.round(1000 * BETA); say(e, X, 530, '× 10', 28, P.ink, 'start');
  for (let i = 0; i < 6; i++) add(neutron(P, { x: X + 190 + i * 34, y: 521, k, r: 11, color: P.extra })); say(e, X + 400, 531, T.late, 30, dark(P.extra), 'start'); faded(e, seg(s, 2, 2.4), () => say(e, X, 620, T.double[0] + ' ' + fmt(two, 2) + ' s', 34, P.main, 'start')); faded(e, seg(s, 5.2, 5.6), () => say(e, X, 675, T.double[1] + ' ' + fmt(twice, 0) + ' s', 34, P.accent, 'start')); say(e, 610, 925, 'k = ' + fmt(1 + RHO, 3) + ' ' + T.kNote, 30, P.ink);
  faded(e, seg(s, 9.6, 10.2), () => { say(e, X, 735, T.ifAll, 32, P.main, 'start'); say(e, 1200, 790, 'dN', 42, P.ink); add(path(P, [[1168, 803], [1232, 803]], { k, width: 4 })); say(e, 1200, 848, 'dt', 42, P.ink); say(e, 1260, 816, '=', 42, P.ink); say(e, 1350, 790, 'k − 1', 42, P.ink); add(path(P, [[1290, 803], [1410, 803]], { k, width: 4 })); say(e, 1350, 848, 'ℓ', 42, P.ink); say(e, 1440, 816, 'N', 42, P.ink); say(e, X, 905, T.same, 28, P.ink, 'start'); say(e, X, 945, T.life, 28, P.ink, 'start'); }); return { twice, two, late, settled: r.held.at(60), k: 1 + RHO };
}
