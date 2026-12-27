// Where is the energy? Pull the plates of a charged capacitor apart: the work goes into the field between them.
import { say, faded } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { PAIR, plates } from '../../../engine/physics/capenergy.mjs';
import { ball, bar } from '../draw.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.6, 7.2, 10.4]; const Q = plates({ ...PAIR, Q: 1 }).C * PAIR.U, PX = 190;   // px for a millimetre

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, d = 1 + eio(seg(s, 1, 3.6)), p = plates({ ...PAIR, d: d * 1e-3, Q }), p0 = plates({ ...PAIR, Q }), L = 300, R = L + PX * d, y0 = 350, y1 = 790, vol = seg(s, 5.6, 6.2);
  faded(e, vol, () => add('<rect x="' + L * k + '" y="' + y0 * k + '" width="' + ((R - L) * k).toFixed(1) + '" height="' + (y1 - y0) * k + '" fill="' + P.extra + '" fill-opacity=".25"/>', path(P, [[L + PX, y0], [L + PX, y1]], { k, width: 3, dash: '8 9' })));
  for (let i = 0; i < 6; i++) { const y = y0 + 38 + 73 * i; add(vector((L + 14) * k, y * k, (R - 12) * k, y * k, { color: P.accent, k, width: 4, o }), ball(e, L - 34, y, 1, 18), ball(e, R + 34, y, -1, 18)); } add(path(P, [[L, y0], [L, y1]], { k, width: 14 }), path(P, [[R, y0], [R, y1]], { k, width: 14 })); if (s > 0.6 && s < 3.7) { add(vector((R + 80) * k, 570 * k, (R + 210) * k, 570 * k, { color: P.main, k, width: 11, o })); say(e, R + 145, 540, T.pull, 32, P.main); }
  say(e, (L + R) / 2, 850, 'd = ' + fmt(d, 1) + ' mm', 38, P.ink); say(e, 490, 915, T.alone, 30, P.ink);
  const X = 1130, row = (y, n, v, c) => { say(e, X, y, n, 34, P.ink, 'start'); say(e, 1790, y, v, 42, c, 'end'); }; row(390, T.charge, T.stays, P.ink); row(465, T.volt, fmt(p.U, 0) + ' V', P.accent); row(540, T.strength, fmt(p.field / 1e3, 0) + ' kV/m', P.accent); row(615, T.en, fmt(p.energy * 1e6, 2) + ' µJ', P.main); add(bar(e, X, 650, (330 * p.energy) / p0.energy, 40, P.main, 0.8)); add(path(P, [[X + 330, 640], [X + 330, 700]], { k, width: 4 }));
  faded(e, seg(s, 8.6, 9.2), () => { say(e, 1460, 820, T.density, 32, P.ink); say(e, 1460, 890, 'w = ½ ε₀ E²', 52, dark(P.extra)); say(e, 1460, 945, T.holds, 28, P.ink); }); return { d, U: p.U, E: p.energy, E0: p0.energy, field: p.field, work: p0.force * (d - 1) * 1e-3 };
}
