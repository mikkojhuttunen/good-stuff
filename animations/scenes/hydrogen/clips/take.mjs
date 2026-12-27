// An atom in its ground state takes only a photon that fits. The arrow is the photon's energy, drawn from the lowest level.
import { ladder, photon, electron } from '../../../engine/levels.mjs';
import { say } from '../../../engine/pair.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { eV, hop } from '../draw.mjs';
import { level, TRY } from '../setup.mjs';

const GAP = 2; export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.7, 3.7, 5.7, 8.6];

export function draw(e) {
  const { P, o, k, T, s, add, fmt } = e, low = -14.4, L = ladder(P, o, { x: 230, y: 330, w: 430, h: 500, lim: [low, 0], k, list: [1, 2, 3].map(n => ({ E: level(n), label: 'n = ' + n, right: eV(e, level(n), 1), hot: n === 1 })).concat({ E: 0, dash: true, right: '' }) }); add(L.svg); say(e, 375, 306, T.free, 30, P.ink, 'start');
  const i = Math.max(0, Math.min(3, Math.floor(s / GAP))), t = s - i * GAP, q = TRY[i], y1 = L.at(level(1)), top = q.E + level(1), yTop = L.at(top), arr = s >= 0 ? seg(t, 0.5, 0.9) : 0;
  if (arr > 0 && q.kind !== 'passes') add(vector(350 * k, y1 * k, 350 * k, (y1 + (yTop - y1) * arr) * k, { color: P.accent, k, width: 8, o }));
  if (arr > 0 && q.kind === 'passes') { const y = y1 + (yTop - y1) * arr, m = (u, v) => r1(u * k) + ' ' + r1(v * k); add('<path d="M' + m(350, y1) + 'L' + m(350, y) + '" stroke="' + P.accent + '" stroke-width="' + r1(7 * k) + '" stroke-dasharray="' + r1(16 * k) + ' ' + r1(12 * k) + '"/>'); if (arr >= 1) add('<path d="M' + m(332, y - 18) + 'L' + m(368, y + 18) + 'M' + m(368, y - 18) + 'L' + m(332, y + 18) + '" stroke="' + P.main + '" stroke-width="' + r1(8 * k) + '" stroke-linecap="round"/>'); }
  if (s >= 0) { const x = 190 + 400 * t; if (x < 330 || (q.kind === 'passes' && x < 1000)) add(photon(P, { x: x, y: y1 + 56, k, nm: q.nm, color: P.accent, length: 130, amp: 18 })); } if (q.kind === 'freed' && t > 1) add(electron(P, { x: 480, y: y1, k, op: 0.3 }), electron(P, { x: 660 + 110 * seg(t, 1, 2), y: yTop, k, op: seg(t, 1, 1.15) })); else hop(e, { x: 480, from: y1, to: q.kind === 'taken' ? L.at(top) : y1, t: q.kind !== 'taken' || s < 0 ? -1 : t - 1 });
  TRY.forEach((r, j) => { const y = 380 + 112 * j, on = s >= j * GAP + 1.5; say(e, 1240, y, fmt(r.E, 1) + ' eV', 46, s >= j * GAP ? P.accent : P.ink, 'end'); if (on) say(e, 1290, y, r.kind === 'taken' ? T.taken + ' n = ' + r.n : r.kind === 'freed' ? T.freed : T.passes, 38, P.ink, 'start'); if (on && r.kind === 'freed') say(e, 1290, y + 52, T.keeps + ' ' + fmt(r.rest, 1) + ' eV', 34, P.ink, 'start'); });
  say(e, 1240, 300, T.photon, 32, P.ink, 'end'); say(e, 1290, 300, T.atom, 32, P.ink, 'start'); return { i, kinds: TRY.map(r => r.kind), rest: TRY[3].rest };
}
