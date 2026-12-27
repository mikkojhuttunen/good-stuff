// Only the mass inside the orbit counts: the speed weighs it. Mass in one point against mass spread out in a ball.
import { body, path } from '../../../engine/orbits.mjs';
import { rng } from '../../../engine/core.mjs';
import { pair, say, faded, trace } from '../../../engine/pair.mjs';
import { curve } from '../../../engine/plot.mjs';
import { seg } from '../../../engine/core.mjs';
import { ball } from '../../../engine/physics/galaxies.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.4, 7, 9.4]; const B = ball(1, 1, 1), R = 170, DOTS = (() => { const q = rng('ball'), out = []; while (out.length < 150) { const p = [2 * q() - 1, 2 * q() - 1, 2 * q() - 1]; if (Math.hypot(...p) < 1) out.push(p); } return out; })();   // R: px of the ball

export function draw(e) {
  const { o, P, k, T, s, add, dark } = e, C = [500, 575], r = 0.25 + 0.25 * seg(s, 1, 2) + 0.5 * seg(s, 2.8, 4.2) + 0.9 * seg(s, 4.8, 6.8), a = 0.6 + s * 0.9, x = C[0] + r * R * Math.cos(a), y = C[1] - r * R * Math.sin(a);
  for (const [u, v, w] of DOTS) { const inn = Math.hypot(u, v, w) < r; add('<circle cx="' + ((C[0] + u * R) * k).toFixed(1) + '" cy="' + ((C[1] + v * R) * k).toFixed(1) + '" r="' + ((inn ? 7 : 5) * k).toFixed(1) + '" fill="' + (inn ? dark(P.extra) : 'none') + '" stroke="' + dark(P.extra) + '" stroke-width="' + (2 * k).toFixed(1) + '"' + (inn ? '' : ' stroke-opacity=".5"') + '/>'); }
  add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + r * R * Math.cos(j * Math.PI / 36), C[1] + r * R * Math.sin(j * Math.PI / 36)]), { k, color: P.main, width: 4 }), body(P, { x, y, r: 13, k, color: P.main }));
  const g = pair(e, { end: 2, xticks: [], xlabel: T.radius, top: { lim: [0, 1.25], ticks: [], label: T.insideMass }, low: { lim: [0, 2], ticks: [], label: T.speedOnly } }), row = (tf, f, from) => add(curve(Array.from({ length: 81 }, (_, i) => from + ((2 - from) * i) / 80).map(u => [u, f(u)]), tf, P.accent, 4, k, 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"')); row(g.f.tf, () => 1, 0); row(g.v.tf, u => 1 / Math.sqrt(u), 0.27);
  trace(e, g.f.tf, B.mass, r, P.main, { step: 0.02 }); trace(e, g.v.tf, B.speed, r, P.main, { step: 0.02 }); say(e, 1750, 312, T.pointMass, 28, P.accent, 'end'); say(e, 500, 948, T.cloud, 30, dark(P.extra));
  faded(e, seg(s, 7.4, 8), () => say(e, 1740, 715, 'M = v²r / G', 48, P.main, 'end')); return { r, mass: B.mass(r), v: B.speed(r), count: DOTS.filter(q => Math.hypot(...q) < r).length };
}
