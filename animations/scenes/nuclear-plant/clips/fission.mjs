// One fission: a neutron goes in, the nucleus stretches and splits, and the products weigh less.
import { nucleus, neutron, burst } from '../../../engine/nuclei.mjs';
import { say, faded, rich } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eo, eio } from '../../../engine/core.mjs';
import { FISSION, MASS, total, released } from '../../../engine/physics/nuclear.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0.3, 2.3, 4.2, 6.6, 10]; const C = [570, 560], TILT = -0.25;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, hit = 1.3, split = 2.6, a = total(FISSION.before), b = total(FISSION.after), Q = released(FISSION.before, FISSION.after), u = eo(seg(s, split, split + 1.7));
  if (s < hit) { const x = 150 + (C[0] - 115 - 150) * seg(s, 0, hit); add(path(P, [[Math.max(130, x - 90), C[1]], [x - 24, C[1]]], { k, width: 4, dash: '10 9' }), neutron(P, { x, y: C[1], k })); }
  if (s < split) { const st = eio(seg(s, hit + 0.1, split)), wob = s > hit ? 0.06 * Math.sin((s - hit) * 9) : 0; add(nucleus(P, { x: C[0], y: C[1], Z: 92, A: s < hit ? 235 : 236, k, seed: 'U', stretch: Math.max(0, st + wob), turn: TILT }).svg); say(e, C[0], 790, s < hit ? 'U-235' : 'U-236', 40, P.ink); }
  else {
    const d = 330 * u + 85, ba = [C[0] - d * (92 / 233) * 1.35 * Math.cos(TILT), C[1] - d * (92 / 233) * 1.35 * Math.sin(TILT)], kr = [C[0] + d * (141 / 233) * 1.35 * Math.cos(TILT), C[1] + d * (141 / 233) * 1.35 * Math.sin(TILT)]; faded(e, 1 - seg(s, split, split + 1.5), () => add(burst(P, { x: C[0], y: C[1], r: 230, k })));
    add(nucleus(P, { x: ba[0], y: ba[1], Z: 56, A: 141, k, seed: 'Ba' }).svg, nucleus(P, { x: kr[0], y: kr[1], Z: 36, A: 92, k, seed: 'Kr' }).svg); say(e, ba[0], ba[1] + 140, 'Ba-141', 36, P.ink); say(e, kr[0], kr[1] + 130, 'Kr-92', 36, P.ink);
    for (const g of [1.05, 1.75, -1.35]) { const r = 60 + 230 * u, p = [C[0] + r * Math.cos(g), C[1] - r * Math.sin(g)]; add(path(P, [[C[0] + (r - 90 * u) * Math.cos(g), C[1] - (r - 90 * u) * Math.sin(g)], [p[0] - 24 * Math.cos(g), p[1] + 24 * Math.sin(g)]], { k, width: 4, dash: '10 9' }), neutron(P, { x: p[0], y: p[1], k })); }
  }
  faded(e, seg(s, 3.2, 3.8), () => say(e, 570, 945, 'n + U-235 → Ba-141 + Kr-92 + 3 n', 40, P.ink));
  const X = 1200, row = (y, n, v, c, on, z = 38) => faded(e, on, () => { say(e, X, y, n, 34, P.ink, 'start'); say(e, 1790, y, v, z, c, 'end'); });
  row(380, T.before, fmt(a, 3) + ' u', P.accent, seg(s, 4.8, 5.3)); row(450, T.after, fmt(b, 3) + ' u', P.accent, seg(s, 5.2, 5.7)); faded(e, seg(s, 5.8, 6.3), () => add(path(P, [[X, 485], [1790, 485]], { k, width: 3 }))); row(540, T.missing, fmt(a - b, 3) + ' u', P.main, seg(s, 5.8, 6.3), 42);
  faded(e, seg(s, 7.4, 8), () => { say(e, X, 660, 'E = mc²', 46, P.ink, 'start'); say(e, 1790, 660, fmt(Q, 0) + ' MeV', 46, dark(P.extra), 'end'); }); faded(e, seg(s, 8.4, 9), () => { say(e, X, 745, T.later, 32, P.ink, 'start'); say(e, 1790, 800, '≈ ' + FISSION.all + ' MeV', 42, dark(P.extra), 'end'); rich(e, 1790, 862, ['= 3,2 × 10'.replace(',', e.o.lang === 'fi' ? ',' : '.'), ['−11'], ' J'], 38, dark(P.extra), 'end'); });
  return { lost: a - b, Q, protons: MASS['Ba-141'][0] + MASS['Kr-92'][0] };
}
