// Largest kinetic energy against the frequency: a straight line, the same slope for every metal.
import { colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { H, METALS, freq, edge, kinetic } from '../../../engine/physics/photoelectric.mjs';
import { W, RED, GREEN, BLUE, VIOLET, dash } from '../setup.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [1.6, 4, 6.4, 8.8, 11.4]; const LIGHT = [RED, GREEN, BLUE, VIOLET, 300, 230];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, Z = METALS.zinc, g = plot(P, o, { x: 230 * k, y: 330 * k, w: 830 * k, h: 500 * k, xlim: [0, 1600], ylim: [-5, 3.6], xlabel: T.freq, ylabel: T.ek, k, ticks: { x: [0, 400, 800, 1200, 1600].map(v => [v, String(v)]), y: [-4, -2, 0, 2].map(v => [v, String(v).replace('-', '−')]) } }), f0 = edge(W).THz, fz = edge(Z).THz;
  for (let i = 0; i < 40; i++) { const a = 428 + (789 - 428) * (i / 40), p = g.tf([a, -4.55]), q = g.tf([a + (789 - 428) / 40, -4.9]); add('<rect x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" width="' + (q[0] - p[0] + 0.7 * k).toFixed(1) + '" height="' + (q[1] - p[1]).toFixed(1) + '" fill="' + colourOf(P, 299792 / (a + 4)) + '"/>'); } say(e, g.tf([815, 0])[0] / k, g.tf([0, -4.85])[1] / k, T.bandUv, 28, P.ink, 'start');
  add(g.axes, dotted([g.tf([0, 0]), g.tf([1600, 0])], P.ink, k, 3)); LIGHT.forEach((nm, i) => faded(e, seg(s, 0.15 * i, 0.15 * i + 0.3), () => { const E = kinetic(nm, W), p = g.tf([freq(nm), Math.max(0, E)]); add(E > 0 ? dot(p, dark(colourOf(P, nm)), k, 13) : '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + 11 * k + '" fill="' + P.ground + '" stroke="' + dark(colourOf(P, nm)) + '" stroke-width="' + 5 * k + '"/>'); }));
  const u = eio(seg(s, 2.2, 3.4)); if (u > 0.01) add(curve([[f0, 0], [f0 + (1500 - f0) * u, H * (1500 - f0) * u]], g.tf, P.accent, 6, k)); faded(e, seg(s, 3, 3.5), () => { const p = g.tf([f0, 0]); say(e, p[0] / k + 6, p[1] / k + 46, fmt(f0, 0) + ' THz', 32, P.accent, 'start'); say(e, 700, 415, T.potassium, 32, P.accent, 'end'); });
  faded(e, seg(s, 5, 5.5), () => { const a = [900, H * (900 - f0)], b = [1230, H * (1230 - f0)], q = g.tf([1230, a[1]]); add(path(P, [g.tf(a), q, g.tf(b)].map(v => [v[0] / k, v[1] / k]), { k, width: 4 })); say(e, q[0] / k + 14, (q[1] + g.tf(b)[1]) / 2 / k + 14, 'h', 46, P.main, 'start'); });
  faded(e, seg(s, 7.2, 7.8), () => { add(curve([[fz, 0], [1600, H * (1600 - fz)]], g.tf, dark(P.extra), 6, k, dash(k, 16, 9))); const p = g.tf([fz, 0]); say(e, p[0] / k + 6, p[1] / k + 46, fmt(fz, 0) + ' THz', 32, dark(P.extra), 'start'); });
  faded(e, seg(s, 9.6, 10.2), () => { add(curve([[0, -W], [f0, 0]], g.tf, P.accent, 4, k, dash(k, 3, 11)), curve([[0, -Z], [fz, 0]], g.tf, dark(P.extra), 4, k, dash(k, 3, 11))); say(e, g.tf([90, -W])[0] / k, g.tf([0, -W])[1] / k + 34, '−W', 34, P.accent, 'start'); say(e, g.tf([90, -Z])[0] / k, g.tf([0, -Z])[1] / k + 26, '−W', 34, dark(P.extra), 'start'); });
  const X = 1160; say(e, X, 390, T.open, 30, P.ink, 'start'); faded(e, seg(s, 3, 3.5), () => { say(e, X, 490, T.potassium + ': ' + fmt(W, 2) + ' eV', 36, P.accent, 'start'); say(e, X, 535, T.starts + ' ' + fmt(edge(W).nm, 0) + ' nm (' + T.green + ')', 30, P.ink, 'start'); }); faded(e, seg(s, 5, 5.5), () => { say(e, X, 625, T.slope, 30, P.ink, 'start'); say(e, X, 680, 'h = ' + fmt(H, 5) + ' eV / THz', 38, P.main, 'start'); }); faded(e, seg(s, 7.2, 7.8), () => { say(e, X, 770, T.zinc + ': ' + fmt(Z, 1) + ' eV', 36, dark(P.extra), 'start'); say(e, X, 815, T.starts + ' ' + fmt(edge(Z).nm, 0) + ' nm (' + T.uv + ')', 30, P.ink, 'start'); }); return { f0, fz, nm: edge(W).nm };
}
