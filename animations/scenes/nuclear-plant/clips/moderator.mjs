// Slowing down: a fast neutron loses its energy in collisions with the hydrogen of water, and then splits a nucleus. A control rod catches it.
import { neutron, caught, burst } from '../../../engine/nuclei.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg, rng } from '../../../engine/core.mjs';
import { FAST, SLOW, collisions, speed } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 13.4, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 5.65, 7.2, 12.1]; const N = Math.round(collisions(FAST, SLOW)), A = [300, 480], B = [800, 640];
const way = (() => { const r = rng('walk'), q = [A]; for (let i = 1; i <= N; i++) { const u = i / (N + 1); q.push([A[0] + (B[0] - A[0]) * u + (r() - 0.5) * 80, A[1] + (B[1] - A[1]) * u + (r() - 0.5) * 170].map((v, j) => (j ? Math.max(370, Math.min(790, v)) : Math.max(340, Math.min(765, v))))); } q.push(B); return q; })();
const E = i => FAST * Math.exp(-Math.min(i, N) * (Math.log(FAST / SLOW) / N)), when = i => 0.22 * i + 0.005 * i * i, count = t => { let i = 0; while (i < N + 1 && when(i + 1) <= t) i++; return i; };   // later steps take longer: the neutron is slower

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, rect = (x, y, w, h, c) => add('<rect x="' + x * k + '" y="' + (y * k).toFixed(1) + '" width="' + w * k + '" height="' + (h * k).toFixed(1) + '" fill="' + c + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'), second = s > 7.8, t = Math.max(0, second ? (s - 7.8) * 1.25 : s), rod = seg(s, 7.6, 8.5), stop = 16, i = second ? Math.min(stop, count(t)) : count(t), done = !second && i > N, held = second && i >= stop, next = way[Math.min(i + 1, N + 1)], u = done || held ? 0 : (t - when(i)) / (when(i + 1) - when(i));
  add('<rect x="' + 290 * k + '" y="' + 330 * k + '" width="' + 520 * k + '" height="' + 500 * k + '" fill="' + (P.lens || P.accent) + '" fill-opacity=".6"/>'); rect(210, 330, 80, 500, mix(P.extra, P.ground, 0.6)); rect(810, 330, 80, 500, mix(P.extra, P.ground, 0.6)); say(e, 250, 875, T.fuel, 32, dark(P.extra)); say(e, 850, 875, T.fuel, 32, dark(P.extra)); say(e, 550, 875, T.water, 32, P.accent);
  const sx = way[stop][0]; if (rod > 0) { rect(sx + 12, 300, 44, 40 + 490 * rod, mix(P.ink, P.ground, 0.75)); say(e, sx + 34, 925, T.rod, 32, P.ink); }
  const p = [way[i][0] + (next[0] - way[i][0]) * u, way[i][1] + (next[1] - way[i][1]) * u], tail = way.slice(0, i + 1); add(path(P, [...tail, p], { k, width: 4, color: P.accent, dash: '9 7' })); for (let j = 1; j <= Math.min(i, N); j++) add('<circle cx="' + way[j][0] * k + '" cy="' + way[j][1] * k + '" r="' + 5 * k + '" fill="' + P.ink + '"/>');
  if (held) add(caught(P, { x: sx + 34, y: way[stop][1], k, r: 15 })); else if (!done) add(neutron(P, { x: p[0], y: p[1], k, r: 15 })); else { const g = seg(t, when(N + 1), when(N + 1) + 0.5); add(burst(P, { x: 850, y: B[1], r: 60 + 20 * g, k })); [[-0.5, 1], [0.35, 1], [2.5, 1]].forEach(([a]) => add(neutron(P, { x: 850 + 105 * g * Math.cos(a), y: B[1] + 105 * g * Math.sin(a), k, r: 11 }))); }
  const n = Math.min(i, N), g = plot(P, o, { x: 1240 * k, y: 350 * k, w: 520 * k, h: 360 * k, xlim: [0, 20], ylim: [-2, 7], xlabel: T.hits, ylabel: T.energy, k, ticks: { x: [0, 5, 10, 15, 20].map(v => [v, String(v)]), y: [[6, '1 M'], [3, '1000'], [0, '1']] } }); add(g.axes); if (n) add(curve(Array.from({ length: n + 1 }, (_, j) => [j, Math.log10(E(j))]), g.tf, P.accent, 5, k)); add(dot(g.tf([n, Math.log10(E(n))]), P.main, k, 13));
  const v = speed(E(n)) / 1e3, en = E(n); say(e, 1500, 870, T.speed + ' ' + (v > 1000 ? fmt(Math.round(v / 1000), 0) + ' 000' : fmt(v, v < 10 ? 1 : 0)) + ' km/s', 40, P.main); say(e, 1500, 930, T.energyNow + ' ' + (en >= 1e6 ? fmt(en / 1e6, 0) + ' MeV' : en >= 1e3 ? fmt(en / 1e3, 0) + ' keV' : fmt(en, en < 1 ? 3 : 0) + ' eV'), 34, P.ink); return { n, v, E: en, done, held };
}
