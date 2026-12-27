// Three ways to calm down: a nucleus sends out a helium nucleus, an electron or a photon.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { nucleus } from '../../../engine/nuclei.mjs';
import { alpha, beta, gamma } from '../../../engine/shields.mjs';
import { ALPHA, BETA, MA, ME, C, speed, round, sep } from '../setup.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.2, 7.8, 11.6]; const AT = [1.2, 3.8, 6.4], V = [speed(ALPHA, MA), speed(BETA, ME), C].map(round);

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, i = s < 3.4 ? 0 : s < 6 ? 1 : 2, t = s - AT[i], shake = t < 0 && t > -0.6 ? 5 * Math.sin(s * 60) : 0; add(nucleus(P, { x: 350 + shake, y: 540, Z: 95, A: 241, k, r0: 21, seed: 'abg' }).svg); const x = 470 + Math.max(0, t) * 330; if (t > 0 && x < 990) { if (i === 0) alpha(e, x, 540, 24); else if (i === 1) beta(e, x, 540, 20); else gamma(e, x, 540, { len: 150, amp: 28 }); } if (s < 1) say(e, 700, 560, '?', 90, P.main); else say(e, 760, 660, T.names[i], 44, P.main); if (t > 0.3) { say(e, 450, 820, T.after[i], 34, P.ink); say(e, 450, 875, T.change[i], 32, P.accent); }
  T.names.forEach((n, j) => faded(e, seg(s, AT[j] + 0.3, AT[j] + 0.7), () => { const y = 330 + 190 * j; if (j === 0) alpha(e, 1140, y - 12, 18); else if (j === 1) beta(e, 1140, y - 12, 16); else gamma(e, 1140, y - 12, { len: 80, amp: 16 }); say(e, 1210, y, n + ': ' + T.what[j], 38, P.ink, 'start'); say(e, 1210, y + 52, T.charge[j], 32, P.accent, 'start'); faded(e, seg(s, 8.8, 9.2), () => say(e, 1210, y + 100, (j < 2 ? T.about + ' ' : '') + sep(V[j]) + ' km/s', 34, dark(P.extra), 'start')); })); return { V };
}
