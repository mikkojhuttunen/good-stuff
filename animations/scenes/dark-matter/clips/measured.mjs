// The measurement: hydrogen gas shines at a wavelength of 21 cm, and the shift tells the speed. The speed does not fall.
import { galaxy } from '../../../engine/galaxies.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { body, path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { NGC3198 as N, graph, line, points, C, SC, EDGE } from '../setup.mjs';
import { MYR } from '../../../engine/physics/galaxies.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 5.2, 7, 10.4]; const RATE = 60, LINE = 211.061, LIGHT = 299792;   // million years in one second, mm, km/s

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, up = eio(seg(s, 5.6, 6.6)), tilt = 0.35 + 0.65 * up, tag = 1 - seg(s, 5.4, 5.8), race = Math.max(0, s - 6.6) * RATE * 4, t = Math.max(0, s) * RATE; add(galaxy(P, { x: C[0], y: C[1], scale: SC, k, speed: N.total, t, tilt, op: s > 6.6 ? 0.45 : 1 }));
  const L = EDGE * SC, shift = (LINE * N.data.at(-1)[1]) / LIGHT;
  faded(e, tag, () => { for (const [d, c] of [[1, P.accent], [-1, P.main]]) { const x = C[0] - d * (L - 6); add(vector(x * k, C[1] * k, x * k, (C[1] + d * 105) * k, { color: c, k, width: 7, o })); } say(e, C[0] - L + 20, 750, T.towards, 30, P.accent); if (s > 1) say(e, C[0] - L + 20, 790, '−' + fmt(shift, 1) + ' mm', 32, P.accent); say(e, C[0] + L - 20, 370, T.away, 30, P.main); if (s > 1) say(e, C[0] + L - 20, 410, '+' + fmt(shift, 1) + ' mm', 32, P.main); if (s > 1) say(e, C[0], 925, T.line21, 30, P.ink); });
  if (s > 6.6) { add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + L * Math.cos(j * Math.PI / 36), C[1] + L * Math.sin(j * Math.PI / 36)]), { k, width: 2.5, op: 0.5 })); for (const [v, c] of [[N.visible(EDGE), P.ground], [N.data.at(-1)[1], P.main]]) { const a = 0.3 + (v * race) / (EDGE * MYR), x = C[0] + L * Math.cos(a), y = C[1] - L * Math.sin(a); add(body(P, { x, y, r: 15, k, color: c })); } }
  if (s > 6.6) { say(e, C[0] - 20, 945, T.realOne, 30, P.main, 'end'); say(e, C[0] + 20, 945, T.expected, 30, P.ink, 'start'); }
  const g = graph(e); line(e, g, N.visible, EDGE, P.ink, { width: 4, dash: '14 9' }); say(e, 1700, 660, T.fromVisible, 28, P.ink, 'end'); const to = EDGE * seg(s, 2.6, 5), n = points(e, g, s > 2.6 ? to : -1, P.main); if (s > 5) say(e, 1740, 340, T.measured, 32, P.main, 'end'); return { n, shift, v: N.data.at(-1)[1], expected: N.visible(EDGE) };
}
