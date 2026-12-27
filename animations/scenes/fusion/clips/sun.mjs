// What makes the Sun shine? Three candidates on a scale where every step is ten times more years.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { dotted } from '../../../engine/board.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { choices } from '../../../engine/story.mjs';
import { lifetimes, SUN } from '../../../engine/physics/fusion.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const X0 = 560, D = 78, at = y => X0 + D * (Math.log10(y) - 1), Y = [400, 520, 640];
export function draw(e) {
  const { P, k, T, s, add, dark } = e, l = lifetimes(), v = [l.coal, l.shrink, l.fusion], c = [P.ink, P.accent, P.main], from = [4.6, 8.8, 13]; for (const [r, op] of [[122, 0.18], [100, 0.3]]) add('<circle cx="' + 250 * k + '" cy="' + 480 * k + '" r="' + r * k + '" fill="' + P.extra + '" fill-opacity="' + op + '"/>'); add('<circle cx="' + 250 * k + '" cy="' + 480 * k + '" r="' + 82 * k + '" fill="' + mix(P.extra, '#FFFFFF', 0.75) + '" stroke="' + P.extra + '" stroke-width="' + 5 * k + '"/>'); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + s * 0.06; add('<path d="M' + (250 + 134 * Math.cos(a)) * k + ' ' + (480 + 134 * Math.sin(a)) * k + 'L' + (250 + 160 * Math.cos(a)) * k + ' ' + (480 + 160 * Math.sin(a)) * k + '" stroke="' + P.extra + '" stroke-width="' + 7 * k + '" stroke-linecap="round"/>'); }
  say(e, 250, 700, '3,8 × 10'.replace(',', e.o.lang === 'fi' ? ',' : '.'), 34, P.ink, 'end'); say(e, 254, 684, '26', 24, P.ink, 'start'); say(e, 288, 700, 'W', 34, P.ink, 'start');
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.sun, 560, 420); faded(e, seg(s, 3.9, 4.4), () => { [[1, '10'], [3, T.thousand], [6, T.million], [9, T.billion]].forEach(([n, w]) => { const x = X0 + D * (n - 1); add('<path d="M' + x * k + ' ' + 690 * k + 'v' + 16 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, x, 742, w, 28, P.ink); }); add('<path d="M' + X0 * k + ' ' + 690 * k + 'H' + 1400 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, 970, 794, T.years, 32, P.ink); });
  Y.forEach((y, i) => faded(e, seg(s, from[i], from[i] + 0.4), () => { const w = (at(v[i]) - X0) * eio(seg(s, from[i] + 0.2, from[i] + 1.6)); add('<rect x="' + X0 * k + '" y="' + (y - 22) * k + '" width="' + w * k + '" height="' + 44 * k + '" fill="' + c[i] + '" fill-opacity=".7" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, X0, y - 36, T.sources[i], 32, c[i], 'start'); })); faded(e, seg(s, 5, 5.5), () => { add(dotted([[at(SUN.age) * k, 350 * k], [at(SUN.age) * k, 690 * k]], dark(P.extra), k, 7)); say(e, at(SUN.age) + 10, 338, T.age, 30, dark(P.extra)); }); faded(e, seg(s, 17, 17.5), () => say(e, 120, 890, T.only, 40, P.main, 'start')); return { ...l };
}
