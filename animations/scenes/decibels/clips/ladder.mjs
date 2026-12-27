// The same four sounds on a line of intensity and on a line of decibels.
import { say, faded, rich } from '../../../engine/pair.mjs';
import { place, line, mark, hop } from '../../../engine/logscale.mjs';
import { SOUNDS } from '../../../engine/physics/sound.mjs';
import { seg, eio } from '../../../engine/core.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 4, 5.8, 8, 11.4]; const Y = 590, UP = { whisper: 60, talk: 120, vacuum: 180, concert: 60 }, UP2 = { whisper: 60, talk: 60, vacuum: 120, concert: 60 };

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, m = eio(seg(s, 1.4, 3.6)), g = { x: 200, w: 1500, lo: -12, hi: -2, share: m }, C = [P.accent, dark(P.extra), P.ink, P.main]; add(line(P, { x: 200, y: Y, w: 1500, k }));
  faded(e, 1 - 2 * m, () => { for (const v of [0, 0.0025, 0.005, 0.0075, 0.01]) { add('<path d="M' + (200 + 150000 * v) * k + ' ' + (Y - 8) * k + 'v' + 16 * k + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, 200 + 150000 * v, Y + 55, v ? fmt(v, 4) : '0', 30, P.ink); } say(e, 950, 720, T.intensity, 36, P.ink); });
  SOUNDS.forEach((q, i) => { const x = place(g, q.I), u = UP[q.name] + (UP2[q.name] - UP[q.name]) * m; add(mark(P, { x, y: Y, k, up: u, color: C[i] })); say(e, x + (m < 0.5 && i < 3 ? 12 : 0), Y - u - 16, T.names[i], 36, C[i], m < 0.5 && i < 3 ? 'start' : 'middle'); });
  faded(e, seg(s, 3.4, 3.8), () => { for (let d = 0; d <= 100; d += 10) { const x = 200 + 15 * d; add('<path d="M' + x * k + ' ' + (Y - 8) * k + 'v' + 16 * k + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, x, Y + 55, String(d), 30, P.ink); } say(e, 200, 710, T.level, 34, P.ink, 'start'); });
  faded(e, seg(s, 4.9, 5.3) * (1 - seg(s, 6.6, 7)), () => { add(hop(P, { a: 1100, b: 1250, y: Y + 60, k, h: 26, color: P.accent })); say(e, 1175, 790, T.ten, 34, P.accent); });
  faded(e, seg(s, 6.8, 7.2), () => { add(hop(P, { a: 650, b: 1100, y: Y + 60, k, h: 60, color: P.accent })); say(e, 875, 830, T.thousand, 34, P.accent); });
  faded(e, seg(s, 9.4, 9.8), () => { say(e, 200, 330, T.formula, 46, P.main, 'start'); rich(e, 200, 392, ['I₀ = 10', ['−12'], ' W/m²: ' + T.threshold], 30, P.ink, 'start'); say(e, 950, 915, T.loud, 34, P.ink); }); return { share: m, ratio: SOUNDS[1].I / SOUNDS[0].I, top: SOUNDS[3].I };
}
