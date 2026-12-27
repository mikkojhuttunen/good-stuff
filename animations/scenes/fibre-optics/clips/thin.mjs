// Beyond the core course: why the core of a long cable is thin, and where rays stop being a good picture.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { fibre, ray, zigzag, along } from '../../../engine/refraction.mjs';
import { enter, cone, spread } from '../../../engine/physics/optics/snell.mjs';
import { FIBRE, D } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [1.2, 3.8, 6.4, 9, 12.4]; const BITS = [1, 1, 0, 1], SLOT = 100, NS = L => spread(FIBRE, L) * 1e9;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, slope = Math.tan(enter(cone(FIBRE), FIBRE).inside * D) * 2.2, one = s >= 7.4, far = s >= 4.9 ? 3 : 1, u = Math.max(0, s - 0.3) * 330, w = one ? 0 : NS(1000 * far);
  if (!one) { fibre(e, { x1: 120, x2: 1010, y: 450, core: 90, clad: 140 }); const z = zigzag({ x1: 120, x2: 1010, y: 450, half: 90, slope }); ray(e, along(z, u * 1.0), { width: 7, head: false, color: dark(P.extra), dash: '16 9' }); ray(e, along([[120, 450], [1010, 450]], u), { width: 7, head: false }); say(e, 565, 650, T.thick, 34, P.ink); faded(e, seg(s, 2.6, 3), () => { say(e, 130, 750, T.straight, 34, P.main, 'start'); say(e, 130, 810, T.zigzag + ' ' + fmt(NS(1000), 0) + ' ns', 34, dark(P.extra), 'start'); }); }
  else { fibre(e, { x1: 120, x2: 1010, y: 450, core: 15, clad: 140 }); const pts = [], C = [P.main]; for (const side of [1, -1]) { let d = ''; for (let i = 0; i <= 40; i++) { const y = -60 + 3 * i, a = 90 * Math.exp(-((y / 24) ** 2)); d += (i ? 'L' : 'M') + ((500 + a) * k).toFixed(1) + ' ' + ((450 + y) * k).toFixed(1); } if (side > 0) faded(e, seg(s, 10, 10.4), () => add('<path d="' + d + '" fill="' + P.main + '" fill-opacity=".3" stroke="' + P.main + '" stroke-width="' + 5 * k + '"/>')); } if (s < 10) ray(e, along([[120, 450], [1010, 450]], (s - 7.4) * 600), { width: 7, head: false }); say(e, 565, 650, T.thinCore, 34, P.ink); faded(e, seg(s, 10.2, 10.6), () => { say(e, 130, 750, T.waves, 34, P.main, 'start'); say(e, 130, 810, T.outside, 34, P.ink, 'start'); }); }
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [-20, 640], ylim: [0, 1.5], xlabel: T.ns, ylabel: T.power, k, ticks: { x: [0, 200, 400, 600].map(v => [v, String(v)]), y: [] } }), n = 330, at = i => -20 + (660 * i) / n, width = 20 + w, h = (20 / width) * (one ? 1 : far > 1 ? 6 : 4), f = t => BITS.reduce((q, b, i) => q + (b && t >= i * SLOT && t <= i * SLOT + width ? h : 0), 0); add(g.axes);
  faded(e, one ? 1 : seg(s, 0.2, 0.6), () => { if (s < 2.4) { const f0 = t => BITS.reduce((q, b, i) => q + (b && t >= i * SLOT && t <= i * SLOT + 20 ? 1 : 0), 0); add(curve(Array.from({ length: n + 1 }, (_, i) => [at(i), f0(at(i))]), g.tf, P.accent, 5, k)); } else add(curve(Array.from({ length: n + 1 }, (_, i) => [at(i), f(at(i))]), g.tf, P.main, 5, k)); }); say(e, 1740, 370, s < 2.4 ? T.sent : one ? T.long : far > 1 ? T.after3 : T.after1, 34, s < 2.4 ? P.accent : P.main, 'end'); if (one || (far === 1 && s > 2.4) || s < 2.4) BITS.forEach((b, i) => say(e, 1180 + (560 * (i * SLOT + 30)) / 660, 445, String(b), 36, P.ink)); else say(e, 1640, 470, '?', 60, P.ink); return { ns1: NS(1000), ns3: NS(3000) };
}
