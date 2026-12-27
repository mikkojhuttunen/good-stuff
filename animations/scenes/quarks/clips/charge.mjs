// Two kinds of quarks make a charge of one and a charge of zero.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { hadron, quark } from '../../../engine/quarks.mjs';
import { charge, PROTON, NEUTRON, parts } from '../../../engine/physics/particles.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
export function draw(e) {
  const { P, k, T, s, dark } = e, a = [620, 520], b = [1110, 520]; [['u', '+2/3', 420], ['d', '−1/3', 560]].forEach(([q, c, y]) => { quark(e, { x: 180, y, r: 44, kind: q }); say(e, 250, y + 14, c, 42, P.ink, 'start'); }); const full = s > 4.4; hadron(e, { x: a[0], y: a[1], R: 150, r: 42, list: full ? PROTON : [] }); if (!full) say(e, a[0], a[1] + 30, '?', 90, P.ink); say(e, a[0], 730, T.proton, 38, P.ink); choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.charge, 850, 460);
  faded(e, seg(s, 5.2, 5.8), () => say(e, a[0], 796, '2/3 + 2/3 − 1/3 = 1', 38, P.main)); faded(e, seg(s, 8.6, 9.2), () => { hadron(e, { x: b[0], y: b[1], R: 150, r: 42, list: NEUTRON }); say(e, b[0], 730, T.neutron, 38, P.ink); }); faded(e, seg(s, 9.6, 10.2), () => say(e, b[0], 796, '2/3 − 1/3 − 1/3 = 0', 38, P.accent)); faded(e, seg(s, 13, 13.6), () => say(e, 865, 340, T.one, 34, dark(P.extra))); const q = parts(2, 2); faded(e, seg(s, 17, 17.6), () => say(e, 120, 900, T.helium + ' ' + q.u + ' u + ' + q.d + ' d + ' + q.e + ' ' + T.electrons, 38, dark(P.extra), 'start')); return { p: charge(PROTON), n: charge(NEUTRON), ...q };
}
