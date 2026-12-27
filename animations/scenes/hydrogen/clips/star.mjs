// The same four wavelengths: bright from a hydrogen lamp, dark in the light of a star.
import { photon } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { nmX } from '../../../engine/levels.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { scale, band, BOX } from '../draw.mjs';
import { VIS } from '../setup.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 2, 4, 6, 8.4];

export function draw(e) {
  const { P, k, T, s, add } = e, a = seg(s, 0.8, 1.6), b = seg(s, 2.6, 3.6), c = seg(s, 4.8, 5.6), R = (x, y, r, f, op = 1) => add('<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + f + '" fill-opacity="' + op + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>');
  R(300, 430, 190, P.extra, 0.2); R(300, 430, 100, mix(P.extra, P.ground, 0.75)); say(e, 300, 442, T.star, 34, P.ink); say(e, 300, 662, T.shell, 28, P.ink);
  const go = Math.max(0, s) * 260, way = off => (go + off) % 420, ph = (x, y, nm, op) => photon(P, { x, y, k, nm, length: 130, amp: 16, op }), p = way(0), hx = 440, hy = 360; for (const [nm, y, off] of [[530, 430, 140], [450, 500, 280]]) add(ph(560 + way(off), y, nm, Math.min(1, (420 - way(off)) / 60)));
  if (b < 0.5) add(ph(560 + p, hy, VIS[0], Math.min(1, (420 - p) / 60))); else {   // the gas takes the red photon and sends it out again, in another direction
    add('<circle cx="' + r1(hx * k) + '" cy="' + r1(hy * k) + '" r="' + r1(24 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); say(e, hx, hy + 11, 'H', 30, P.ink); if (p > 60 && p < 320) add('<g transform="rotate(-38 ' + r1(hx * k) + ' ' + r1(hy * k) + ')">' + ph(hx + 160 + 0.45 * (p - 60), hy, VIS[0], Math.min(1, (320 - p) / 60)) + '</g>'); }
  add('<rect x="' + r1(190 * k) + '" y="' + r1(735 * k) + '" width="' + r1(220 * k) + '" height="' + r1(70 * k) + '" rx="' + r1(35 * k) + '" fill="' + mix(P.main, P.ground, 0.25) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'); say(e, 300, 782, 'H', 34, P.ink); say(e, 300, 860, T.lamp, 30, P.ink);
  VIS.slice(0, 2).forEach((nm, i) => { const x = 560 + way(210 * i); add(photon(P, { x, y: 750 + 45 * i, k, nm, length: 130, amp: 16, op: a * Math.min(1, (980 - x) / 60) })); });
  say(e, 1508, 305, T.starLight, 34, P.ink); band(e, 325, 150, { mode: 'absorption', lines: VIS.map(nm => ({ nm, op: b })) }); faded(e, a, () => { say(e, 1508, 632, T.lampLight, 34, P.ink); band(e, 655, 150, { lines: VIS }); }); scale(e, 805);
  if (c > 0) for (const nm of VIS) add('<path d="M' + r1(nmX(BOX, nm) * k) + ' ' + r1(480 * k) + 'V' + r1(652 * k) + '" stroke="' + P.main + '" stroke-opacity="' + c + '" stroke-width="' + r1(4 * k) + '" stroke-dasharray="' + r1(3 * k) + ' ' + r1(11 * k) + '" stroke-linecap="round"/>'); return { dark: b, match: c };
}
