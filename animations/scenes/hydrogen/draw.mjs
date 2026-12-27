// The zoomed ladder of the visible lines and the spectrum strip with its scale.
import { ladder, strip, nmX, electron } from '../../engine/levels.mjs';
import { say, broken, minus } from '../../engine/pair.mjs';
import { vector } from '../../engine/vectors.mjs';
import { r1, seg } from '../../engine/core.mjs';
import { level } from './setup.mjs';
export const BOX = { x: 1090, w: 700, lim: [400, 700] };
export const eV = (e, v, n = 2) => (v < -1e-9 ? '−' : '') + e.fmt(Math.abs(v), n) + ' eV';
export function upper(e, hot = []) {   // levels 2 to 6; the ground state is far below, shown by a broken axis
  const L = ladder(e.P, e.o, { x: 300, y: 290, w: 470, h: 540, lim: [-3.75, 0], k: e.k, list: [2, 3, 4, 5, 6].map(n => ({ E: level(n), label: 'n = ' + n, right: n < 6 ? eV(e, level(n)) : '', hot: hot.includes(n), dy: n === 6 ? -9 : n === 5 ? 4 : 0 })).concat({ E: 0, dash: true }) }); e.add(L.svg);
  e.add('<path d="M' + r1(135 * e.k) + ' ' + r1(840 * e.k) + 'V' + r1(265 * e.k) + '" stroke="' + e.P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * e.k) + '"/>'); broken(e, 135, 812); say(e, 125, 245, e.T.energy, 28, e.P.ink, 'start'); say(e, 535, 268, e.T.free, 28, e.P.ink); return L;
}
export function scale(e, y, box = BOX) { for (const nm of [400, 500, 600, 700]) { const x = nmX(box, nm); e.add('<path d="M' + r1(x * e.k) + ' ' + r1(y * e.k) + 'v' + r1(12 * e.k) + '" stroke="' + e.P.ink + '" stroke-width="' + r1(3 * e.k) + '"/>'); say(e, x, y + 44, String(nm), 28, e.P.ink); } say(e, box.x + box.w / 2, y + 88, e.T.nm, 28, e.P.ink); }
export const band = (e, y, h, q) => e.add(strip(e.P, { ...BOX, y, h, k: e.k, ...q }));
// A jump has no in-between: the electron goes out on one level and comes up on the other; a faint one marks where it was. t: seconds since the jump.
export function hop(e, { x, from, to, t, color }) {
  const u = seg(t, 0, 0.15), one = (y, op) => op > 0 && e.add(electron(e.P, { x, y, k: e.k, op })), d = Math.sign(to - from) * 20;
  if (u > 0 && color) e.add('<g opacity="' + u + '">' + vector(x * e.k, (from + d) * e.k, x * e.k, (to - d) * e.k, { color, k: e.k, width: 7, o: e.o }) + '</g>'); one(from, 1 - 0.7 * u); one(to, u);
}
