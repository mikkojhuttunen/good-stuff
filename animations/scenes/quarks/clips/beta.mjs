// Beta decay: one d quark turns into a u quark, an electron and an antineutrino leave.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { hadron, quark, spots } from '../../../engine/quarks.mjs';
import { electron } from '../../../engine/levels.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { charge, LIFE } from '../../../engine/physics/particles.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
export function draw(e) {
  const { P, k, T, s, add, dark } = e, C = [380, 520], R = 165, u = seg(s, 4.6, 5.8), sp = spots(3, R).map(q => [C[0] + q[0], C[1] + q[1]]), old = sp[1], turned = u >= 0.5; hadron(e, { x: C[0], y: C[1], R, r: 44, list: ['d', turned ? 'u' : 'd', 'u'] }); if (u > 0 && u < 1) add('<circle cx="' + old[0] * k + '" cy="' + old[1] * k + '" r="' + (44 + 34 * Math.sin(Math.PI * u)) * k + '" fill="none" stroke="' + P.extra + '" stroke-width="' + 9 * k + '"/>'); say(e, C[0], 750, turned ? T.proton : T.neutron, 40, turned ? P.main : P.accent); choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.beta, 700, 460);
  faded(e, seg(s, 5.6, 6.2), () => { quark(e, { x: 760, y: 400, r: 38, kind: 'd' }); arrow(e, [815, 400], [915, 400], P.ink, 8); quark(e, { x: 975, y: 400, r: 38, kind: 'u' }); }); const f = eio(seg(s, 8.6, 10)), w = seg(s, 8.2, 8.8) * (1 - seg(s, 9.2, 9.8)); faded(e, w, () => { add('<circle cx="' + (old[0] + 90) * k + '" cy="' + old[1] * k + '" r="' + 34 * k + '" fill="' + P.extra + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, old[0] + 90, old[1] + 14, 'W', 40, P.ground); });
  if (f > 0.02) { const from = [old[0] + 90, old[1]], el = [from[0] + (770 - from[0]) * f, from[1] + (540 - from[1]) * f], nu = [from[0] + (770 - from[0]) * f, from[1] + (670 - from[1]) * f]; add(electron(P, { x: el[0], y: el[1], k, r: 24 })); add('<circle cx="' + nu[0] * k + '" cy="' + nu[1] * k + '" r="' + 14 * k + '" fill="' + P.ground + '" stroke="' + dark(P.extra) + '" stroke-width="' + 5 * k + '" stroke-dasharray="' + 7 * k + ' ' + 5 * k + '"/>'); faded(e, seg(s, 9.6, 10.2), () => { say(e, 820, 552, T.electron, 36, P.accent, 'start'); say(e, 820, 682, T.anti, 36, dark(P.extra), 'start'); }); }
  faded(e, seg(s, 12.8, 13.4), () => { say(e, 120, 836, T.account, 38, P.main, 'start'); [[340, '−1/3', 'd'], [430, '='], [510, '2/3', 'u'], [590, '−'], [640, '1', 'e'], [700, '+'], [780, '0', T.anti]].forEach(([x, w, q]) => { say(e, x, 836, w, 40, P.main); if (q) say(e, x, 876, q, 30, P.ink); }); }); faded(e, seg(s, 17, 17.6), () => say(e, 120, 940, T.life, 36, dark(P.extra), 'start')); return { before: charge(['d']), after: charge(['u', 'e', 'nu']), minutes: LIFE / 60 };
}
