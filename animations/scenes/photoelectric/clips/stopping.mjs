// Measuring the energy: a voltage against the electrons. When the last one turns back, e U0 is its energy.
import { tube } from '../../../engine/photocell.mjs';
import { photon, electron, colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio, rng } from '../../../engine/core.mjs';
import { share } from '../../../engine/physics/photoelectric.mjs';
import { BLUE, VIOLET, left, dash } from '../setup.mjs';

export const spec = { dur: 15, t0: 0.5, slow: 1 };
export const keys = [1.8, 4.6, 7.2, 10, 13.6]; const L = 600, X0 = 230, K = 260 ** 2 / (2 * left(BLUE)), RATE = 5;   // px between the plates; px^2/s^2 for an eV
const volts = s => eio(seg(s, 0, 1.4)) - 1.25 * eio(seg(s, 2, 3)) - (left(BLUE) - 0.25) * eio(seg(s, 5, 5.8)) - (left(VIOLET) - left(BLUE)) * eio(seg(s, 11.4, 12.4)), kind = s => (s > 10.6 ? 2 : s > 8 ? 1 : 0);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, U = volts(s), q = kind(s), nm = q === 2 ? VIOLET : BLUE, Emax = left(nm), y = 390, h = 270, r = rng('fly'); add(tube(P, { x: X0, y, w: L, h, k }));
  for (let j = -8; j < 75; j++) { const a = r(), b = r(), c = r(), t0 = j / RATE; if (t0 > s || s - t0 > 5) continue; const Q = kind(t0), Em = left(Q === 2 ? VIOLET : BLUE), E = Em * (j % 4 === 0 ? 0.98 : 0.15 + 0.75 * a), V = volts(t0), v = Math.sqrt(2 * K * E), ac = (K * V) / L, t = s - t0, x = v * t + 0.5 * ac * t * t; if (x < 0 || x > L - 12) continue; if (V < 0 && t > -v / ac * 2) continue; add(electron(P, { x: X0 + 12 + x * (1 - 24 / L), y: y + 25 + (h - 50) * c, k, r: 12 })); }
  const n = q === 1 ? 4 : 2; for (let i = 0; i < n; i++) { const f = (s * 0.6 + i / n) % 1, x = 900 - f * 640, yy = y + 150 + 95 * Math.sin(i * 2.3); if (s >= 0) add(photon(P, { x: x, y: yy, k, nm, dir: -1, length: 80, amp: 13, op: Math.round(10 * Math.min(1, f * 6, (1 - f) * 8)) / 20 + 0.1 })); }
  add(path(P, [[X0, y + h], [X0, 790], [470, 790]], { k, width: 5 }), path(P, [[X0 + L, y + h], [X0 + L, 790], [590, 790]], { k, width: 5 }), '<circle cx="' + 530 * k + '" cy="' + 790 * k + '" r="' + 60 * k + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>'); say(e, 530, 803, 'U', 42, P.ink); const sg = U >= 0 ? ['−', '+'] : ['+', '−']; if (Math.abs(U) > 0.03) { say(e, 430, 770, sg[0], 46, P.main); say(e, 630, 770, sg[1], 46, P.main); } say(e, 530, 905, 'U = ' + fmt(U, 2).replace('-', '−') + ' V', 44, P.main); say(e, 530, 950, T.shine[q] + ', ' + nm + ' nm', 32, dark(colourOf(P, nm)));
  const g = plot(P, o, { x: 1150 * k, y: 330 * k, w: 620 * k, h: 440 * k, xlim: [-1.1, 1.1], ylim: [0, 2.3], xlabel: T.volt, ylabel: T.current, k, ticks: { x: [-1, -0.5, 0, 0.5, 1].map(v => [v, fmt(v, v % 1 ? 1 : 0).replace('-', '−')]), y: [] } }), I = (u, Q) => (Q === 1 ? 2 : 1) * share(u, left(Q === 2 ? VIOLET : BLUE)), draw1 = (Q, c, d, lo, hi = 1) => add(curve(Array.from({ length: 81 }, (_, i) => lo + ((hi - lo) * i) / 80).map(u => [u, I(u, Q)]), g.tf, c, 5, k, d ? dash(k, ...d) : ''));
  add(g.axes, dotted([g.tf([0, 0]), g.tf([0, 2.2])], P.ink, k, 3)); draw1(0, P.accent, null, s < 8 ? Math.min(0, U) : -1.1, s < 1.8 ? Math.max(0.01, U) : 1); if (s > 8.2) faded(e, seg(s, 8.2, 8.7), () => { draw1(1, P.main, [16, 9], -1.1); say(e, 1770, 352, T.brighter, 30, P.main, 'end'); }); if (s > 10.8) faded(e, seg(s, 10.8, 11.3), () => { draw1(2, dark(P.extra), [3, 11], -1.1); const p = g.tf([-left(VIOLET), 0]); say(e, 1190, p[1] / k - 100, T.violet, 30, dark(P.extra), 'start'); }); add(dot(g.tf([U, I(U, q)]), P.main, k, 14));
  faded(e, seg(s, 6.2, 6.8), () => { say(e, 1460, 918, 'e U₀ = Eₖ', 44, P.ink); say(e, 1460, 962, 'U₀ = ' + fmt(Emax, 2) + ' V', 34, P.main); }); return { U, I: I(U, q), Emax };
}
