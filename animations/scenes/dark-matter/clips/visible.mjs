// A galaxy with the matter we see: stars and gas. The speeds it should have fall off outside the stars.
import { galaxy } from '../../../engine/galaxies.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { dotted } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { NGC3198 as N, graph, line, C, SC, EDGE, KLY } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.6, 7.4, 9.6]; const RATE = 60, STARS = 15;   // million years shown in one second; edge of the starry disc, kpc

export function draw(e) {
  const { P, k, T, s, add, dark } = e, gas = seg(s, 1, 1.8), ring = r => Array.from({ length: 73 }, (_, j) => [C[0] + r * SC * Math.cos(j * Math.PI / 36), C[1] + r * SC * Math.sin(j * Math.PI / 36)]);
  const cut = q => galaxy(P, { x: C[0], y: C[1], scale: SC, k, speed: N.visible, t: Math.max(0, s) * RATE, ...q }); if (gas > 0) add(cut({ stars: 0, op: gas })); add(cut({ gas: 0 }), path(P, ring(STARS), { k, color: dark(P.extra), width: 3, dash: '10 8' }));
  add('<rect x="' + (C[0] - 62) * k + '" y="' + (C[1] - STARS * SC - 50) * k + '" width="' + 124 * k + '" height="' + 44 * k + '" fill="' + P.ground + '" fill-opacity=".85"/>');
  say(e, C[0], C[1] - STARS * SC - 18, T.stars, 32, dark(P.extra)); faded(e, gas, () => say(e, C[0], 925, T.gas, 30, P.accent));
  const g = graph(e), a = EDGE * seg(s, 2.6, 4.4), b = EDGE * seg(s, 5, 7.2); line(e, g, N.stars_v, a, dark(P.extra), { width: 4, dash: '14 9' }); line(e, g, N.gas_v, a, P.accent, { width: 4, dash: '3 10' }); line(e, g, N.visible, b, P.main);
  if (s > 2.6) { say(e, 1180, 925, T.starsOnly, 30, dark(P.extra), 'start'); say(e, 1750, 925, T.gasOnly, 30, P.accent, 'end'); }
  if (s > 6.8) { const p = g.tf([75, N.visible(75 / KLY)]); say(e, p[0] / k + 30, p[1] / k - 26, T.predicted, 30, P.main, 'start'); } if (s > 6.8) say(e, 1750, 372, 'v² = v₁² + v₂²', 40, P.main, 'end'); if (s > 6.8) say(e, 1750, 412, T.squares, 26, P.ink, 'end'); if (s > 7.2) add(dotted([g.tf([STARS * KLY, 0]), g.tf([STARS * KLY, 128])], dark(P.extra), k, 3)); return { edge: N.visible(EDGE), peak: Math.max(...N.data.map(q => N.visible(q[0]))) };
}
