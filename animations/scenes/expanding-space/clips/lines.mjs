// The lines of hydrogen in the laboratory and in the light of two galaxies: all of them move by the same factor.
import { strip, nmX } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { HYDROGEN, C, PER_MLY } from '../../../engine/physics/cosmos.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6, 8.8, 12.2]; const Z = [0, 0.02, 0.06], BOX = { x: 200, w: 860, lim: [400, 720] }, ON = [0, 1.4, 4.2], D = z => (C * z) / PER_MLY;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, Y = [340, 510, 680], sep = v => String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1 '); Z.forEach((z, i) => faded(e, i ? seg(s, ON[i], ON[i] + 0.4) : 1, () => { const u = i ? eio(seg(s, ON[i] + 0.4, ON[i] + 1.4)) : 1; add(strip(P, { x: BOX.x, y: Y[i], w: BOX.w, h: 86, k, lim: BOX.lim, lines: HYDROGEN.map(l => ({ nm: l * (1 + z * u), op: 1 })) })); if (i) for (const l of HYDROGEN) { const a = nmX(BOX, l * (1 + Z[i - 1])), b = nmX(BOX, l * (1 + z * u)); add('<path d="M' + a * k + ' ' + (Y[i - 1] + 88) * k + 'L' + b * k + ' ' + (Y[i] - 2) * k + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '" stroke-dasharray="' + 9 * k + ' ' + 8 * k + '" stroke-opacity=".6"/>'); } if (i) add('<rect x="' + (BOX.x - 6) * k + '" y="' + (Y[i] - 46) * k + '" width="' + (17.5 * T.names[i].length + 12) * k + '" height="' + 38 * k + '" fill="' + P.ground + '"/>'); say(e, BOX.x, Y[i] - 16, T.names[i], 32, P.ink, 'start'); })); for (const v of [400, 500, 600, 700]) say(e, nmX(BOX, v), 810, v + '', 30, P.ink); say(e, BOX.x + BOX.w / 2, 860, T.axis, 32, P.ink);
  faded(e, seg(s, 6.6, 7), () => { say(e, 1160, 330, T.ratio, 34, P.ink, 'start'); HYDROGEN.forEach((l, i) => say(e, 1180, 400 + 58 * i, fmt(l * (1 + Z[2]), 0) + ' / ' + fmt(l, 0) + ' = ' + fmt(1 + Z[2], 2), 40, P.main, 'start')); }); faded(e, seg(s, 9.4, 9.8), () => { say(e, 1160, 640, 'z = 0' + (e.o.lang === 'fi' ? ',' : '.') + '06', 40, P.ink, 'start'); say(e, 1160, 705, 'v = c z = ' + sep(Math.round((C * Z[2]) / 1000) * 1000) + ' km/s', 40, P.accent, 'start'); }); faded(e, seg(s, 10.6, 11), () => { say(e, 1160, 790, T.away, 34, P.ink, 'start'); say(e, 1160, 845, Math.round(D(Z[2]) / 10) * 10 + ' ' + T.mly, 40, dark(P.extra), 'start'); }); return { d: D(Z[2]), v: C * Z[2], last: HYDROGEN[0] * (1 + Z[2]) };
}
