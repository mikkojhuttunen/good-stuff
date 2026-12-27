// All the jumps: to the first level ultraviolet, to the second visible, to the third infrared.
import { ladder, colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { level, SERIES } from '../setup.mjs';

export const spec = { dur: 9.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.8, 3.8, 5.8, 8]; const X0 = 1080, W = 720, Y = 620, lx = nm => X0 + (W * Math.log(nm / 80)) / Math.log(2500 / 80);

export function draw(e) {
  const { P, o, k, T, s, add, fmt } = e, L = ladder(P, o, { x: 220, y: 300, w: 600, h: 540, lim: [-13.9, 0], k, list: [1, 2, 3].map(n => ({ E: level(n), label: 'n = ' + n, hot: true })).concat([4, 5, 6, 7].map(n => ({ E: level(n) })), { E: 0, dash: true }) }), col = nm => (nm < 380 ? P.accent : nm > 700 ? P.extra : colourOf(P, nm)); add(L.svg);
  const vis = [lx(380), lx(700)]; add('<rect x="' + r1(vis[0] * k) + '" y="' + r1((Y - 210) * k) + '" width="' + r1((vis[1] - vis[0]) * k) + '" height="' + r1(210 * k) + '" fill="' + P.ink + '" fill-opacity=".08"/><path d="M' + r1(X0 * k) + ' ' + r1(Y * k) + 'H' + r1((X0 + W) * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>');
  for (const nm of [100, 200, 500, 1000, 2000]) { add('<path d="M' + r1(lx(nm) * k) + ' ' + r1(Y * k) + 'v' + r1(12 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); say(e, lx(nm), Y + 46, String(nm), 28, P.ink); } say(e, X0 + W / 2, Y + 92, T.nm, 28, P.ink); say(e, (vis[0] + vis[1]) / 2, Y - 228, T.visible, 28, P.ink);
  if (s > 1.2) say(e, X0, 765, T.firstFour, 28, P.ink, 'start');
  SERIES.forEach((q, i) => faded(e, seg(s, 0.8 + 2 * i, 1.5 + 2 * i), () => { q.lines.forEach((r, j) => { const x = 270 + 190 * i + 38 * j; add(vector(x * k, L.at(level(r.n)) * k, x * k, (L.at(level(q.low)) - 2) * k, { color: col(r.nm), k, width: 7, o })); add('<path d="M' + r1(lx(r.nm) * k) + ' ' + r1(Y * k) + 'v' + r1(-170 * k) + '" stroke="' + col(r.nm) + '" stroke-width="' + r1(5 * k) + '"/>'); }); const m = q.lines[0]; say(e, [lx(112), lx(515), lx(1500)][i], 330, [T.uv, '', T.ir][i], 32, P.ink); say(e, X0, 815 + 47 * i, T.toLevel + ' n = ' + q.low + ':  ' + fmt(q.lines[3].nm, 0) + '–' + fmt(m.nm, 0) + ' nm', 32, P.ink, 'start'); })); return { uv: SERIES[0].lines.every(r => r.nm < 380), ir: SERIES[2].lines.every(r => r.nm > 700), first: SERIES.map(q => q.lines[0].nm) };
}
