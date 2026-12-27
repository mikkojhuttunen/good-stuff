// Why bones show in an X-ray picture, and why gamma rays of high energy would show almost nothing.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { hand } from '../../../engine/shields.mjs';
import { through, XRAY, CAESIUM } from '../../../engine/physics/shields.mjs';
import { HAND, BONE } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8.2, 12]; const flesh = E => through([['tissue', HAND]], E), bone = E => through([['tissue', HAND - BONE], ['bone', BONE]], E), shade = v => { const c = Math.round(255 * (1 - v)); return '#' + [c, c, c].map(q => q.toString(16).padStart(2, '0')).join(''); }, F = [flesh(XRAY), bone(XRAY), flesh(CAESIUM), bone(CAESIUM)];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, pic = seg(s, 1, 1.6), hard = seg(s, 6.8, 7.4) * (1 - seg(s, 9.4, 9.9)), film = seg(s, 9.6, 10); add('<rect x="' + 330 * k + '" y="' + 250 * k + '" width="' + 460 * k + '" height="' + 640 * k + '" rx="' + 14 * k + '" fill="' + (pic > 0 ? '#050505' : P.ground) + '" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>'); if (pic === 0) hand(e, { x: 560, y: 690, z: 1.12, flesh: mix(P.extra, P.ground, 0.4) }); else { const f = F[0] + (F[2] - F[0]) * hard, b = F[1] + (F[3] - F[1]) * hard; hand(e, { x: 560, y: 690, z: 1.12, flesh: shade(f), bone: shade(b) }); }
  const bar = (y, v, name, c, u) => faded(e, u, () => { say(e, 960, y - 14, name, 34, P.ink, 'start'); add('<rect x="' + 960 * k + '" y="' + y * k + '" width="' + 640 * k + '" height="' + 46 * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '"/><rect x="' + 960 * k + '" y="' + y * k + '" width="' + 640 * v * k + '" height="' + 46 * k + '" fill="' + c + '" fill-opacity=".7"/>'); say(e, 1630, y + 38, fmt(100 * v, 0) + ' %', 44, c, 'start'); });
  faded(e, seg(s, 3.6, 4), () => say(e, 960, 300, T.soft, 38, P.main, 'start')); bar(370, F[0], T.flesh, dark(P.extra), seg(s, 3.6, 4)); bar(490, F[1], T.boneT, P.accent, seg(s, 4.2, 4.6)); faded(e, seg(s, 6.8, 7.2), () => say(e, 960, 640, T.hardT, 38, P.main, 'start')); bar(710, F[2], T.flesh, dark(P.extra), seg(s, 6.8, 7.2)); bar(830, F[3], T.boneT, P.accent, seg(s, 7.4, 7.8)); if (film > 0) faded(e, film, () => say(e, 1380, 950, T.compare, 36, P.main)); return { F, contrast: [F[0] / F[1], F[2] / F[3]] };
}
