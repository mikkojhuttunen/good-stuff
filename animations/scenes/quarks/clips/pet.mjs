// PET: a u quark turns into a d quark, the positron meets an electron, two photons leave in opposite directions, and many lines cross in one place.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { quark } from '../../../engine/quarks.mjs';
import { electron } from '../../../engine/levels.mjs';
import { burst } from '../../../engine/nuclei.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { ANNIHILATION, F18, remains, charge } from '../../../engine/physics/particles.mjs';
import { rng } from '../../../engine/physics/stochastic.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const C = [390, 560], R = 205, SPOT = [C[0] + 58, C[1] - 28], N = 28, g = rng(9), ANGLES = [0.5, ...Array.from({ length: 17 }, (_, i) => (Math.PI * (i + g())) / 17)];
const hit = (a, sign) => { const u = [Math.cos(a) * sign, Math.sin(a) * sign], d = [SPOT[0] - C[0], SPOT[1] - C[1]], b = d[0] * u[0] + d[1] * u[1], t = -b + Math.sqrt(b * b - (d[0] ** 2 + d[1] ** 2 - R * R)); return [SPOT[0] + u[0] * t, SPOT[1] + u[1] * t]; };
const cell = p => { const a = Math.atan2(p[1] - C[1], p[0] - C[0]); return Math.floor((((a / (2 * Math.PI)) * N) % N + N) % N); };
export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, fly = eio(seg(s, 9.6, 10.8)), many = seg(s, 13, 14.8), n = s < 9.6 ? 0 : 1 + Math.round(17 * many), shown = ANGLES.slice(0, n), lit = new Set(fly >= 1 ? shown.flatMap(a => [cell(hit(a, 1)), cell(hit(a, -1))]) : []);
  for (let i = 0; i < N; i++) { const a = (2 * Math.PI * (i + 0.08)) / N, b = (2 * Math.PI * (i + 0.92)) / N, q = (r, t) => ((C[0] + r * Math.cos(t)) * k).toFixed(1) + ' ' + ((C[1] + r * Math.sin(t)) * k).toFixed(1); add('<path d="M' + [q(R, a), q(R + 34, a), q(R + 34, b), q(R, b)].join('L') + 'Z" fill="' + (lit.has(i) ? P.extra : mix(P.ink, P.ground, 0.12)) + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '" stroke-linejoin="round"/>'); }
  add('<ellipse cx="' + C[0] * k + '" cy="' + C[1] * k + '" rx="' + 150 * k + '" ry="' + 104 * k + '" fill="' + mix(P.accent, P.ground, 0.14) + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, C[0], 850, T.ring, 32, P.ink);
  shown.forEach((a, i) => { const u = i ? 1 : fly, A = hit(a, 1), B = hit(a, -1); if (u < 0.02) return; add('<path d="M' + [A, B].map(p => ((SPOT[0] + (p[0] - SPOT[0]) * u) * k).toFixed(1) + ' ' + ((SPOT[1] + (p[1] - SPOT[1]) * u) * k).toFixed(1)).join('L') + '" stroke="' + P.accent + '" stroke-width="' + (i ? 3 : 6) * k + '" stroke-opacity="' + (i ? 0.7 : 1) + '"/>'); });
  if (s > 9.2 && s < 10.4) add(burst(P, { x: SPOT[0], y: SPOT[1], r: 46, k, op: 1 - seg(s, 9.8, 10.4) })); faded(e, seg(s, 14.6, 15.1), () => { add('<circle cx="' + SPOT[0] * k + '" cy="' + SPOT[1] * k + '" r="' + 28 * k + '" fill="none" stroke="' + P.main + '" stroke-width="' + 7 * k + '"/>'); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.pet, 760, 460); const X = 780; faded(e, seg(s, 4.4, 5), () => { say(e, X, 350, T.fluorine, 34, P.ink, 'start'); quark(e, { x: X + 38, y: 420, r: 38, kind: 'u' }); arrow(e, [X + 92, 420], [X + 182, 420], P.ink, 8); quark(e, { x: X + 238, y: 420, r: 38, kind: 'd' }); }); faded(e, seg(s, 5.6, 6.2), () => { say(e, X + 300, 434, '+', 44, P.ink); add('<circle cx="' + (X + 352) * k + '" cy="' + 420 * k + '" r="' + 24 * k + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, X + 352, 434, '+', 40, P.ground); say(e, X + 392, 432, T.positron, 34, P.main, 'start'); });
  faded(e, seg(s, 8.6, 9.2), () => { add('<circle cx="' + (X + 38) * k + '" cy="' + 540 * k + '" r="' + 24 * k + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, X + 38, 554, '+', 40, P.ground); say(e, X + 92, 554, '+', 44, P.ink); add(electron(P, { x: X + 146, y: 540, k, r: 24 })); arrow(e, [X + 192, 540], [X + 272, 540], P.ink, 8); say(e, X + 296, 554, '2 × ' + fmt(ANNIHILATION, 0) + ' keV', 40, P.accent, 'start'); });
  faded(e, seg(s, 14.6, 15.2), () => say(e, X, 650, T.cross, 36, P.main, 'start')); faded(e, seg(s, 17, 17.6), () => { say(e, X, 730, T.half, 34, dark(P.extra), 'start'); say(e, X, 780, T.day + ' ' + fmt(remains(24 * 60) * 1e4, 0) + ' / 10 000', 34, dark(P.extra), 'start'); }); return { keV: ANNIHILATION, half: F18, day: remains(1440), before: charge(['u']), after: charge(['d', 'anti_e']) };
}
