// The same cosine in a magnetic field: how many field lines go through the loop?
import { say, faded } from '../../../engine/pair.mjs';
import { arrow, angleArc, cosineGraph } from '../../../engine/plane.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { phi } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.6, 8.4, 12.2]; const TURN = [[1.2, 2.6, 60], [3.8, 5.2, 30], [6.4, 8, 90]], RAD = Math.PI / 180, C = [540, 540], HALF = 200;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, d = TURN.reduce((q, [a, b, w]) => q + w * eio(seg(s, a, b)), 0), c = Math.cos(d * RAD), si = Math.sin(d * RAD); let through = 0;
  for (let i = 0; i < 10; i++) { const off = -170 + 40 * i, y = C[1] + off, hit = Math.abs(off) < HALF * Math.abs(c) - 0.5; if (hit) through++; const col = hit ? P.accent : P.ink, op = hit ? 1 : 0.35; add('<path d="M' + 130 * k + ' ' + y * k + 'H' + 930 * k + 'm' + -16 * k + ' ' + -9 * k + 'l' + 18 * k + ' ' + 9 * k + 'l' + -18 * k + ' ' + 9 * k + '" fill="none" stroke="' + col + '" stroke-opacity="' + op + '" stroke-width="' + (hit ? 5 : 3) * k + '"/>'); }
  const a = [C[0] - HALF * si, C[1] - HALF * c], b = [C[0] + HALF * si, C[1] + HALF * c]; add('<path d="M' + a.map(v => v * k).join(' ') + 'L' + b.map(v => v * k).join(' ') + '" stroke="' + P.ink + '" stroke-width="' + 18 * k + '" stroke-linecap="round"/><path d="M' + a.map(v => v * k).join(' ') + 'L' + b.map(v => v * k).join(' ') + '" stroke="' + P.extra + '" stroke-width="' + 10 * k + '" stroke-linecap="round"/>'); arrow(e, C, [C[0] + 170 * c, C[1] - 170 * si], P.main, 10); say(e, C[0] + 200 * c, C[1] - 200 * si + (d < 20 || d > 160 ? -22 : 0), 'n', 42, P.main); angleArc(e, { x: C[0], y: C[1], r: 72, to: d }); say(e, 950, 350, 'B', 42, P.accent, 'start');
  say(e, 150, 820, T.lines, 34, P.ink, 'start'); say(e, 930, 820, String(through), 44, P.accent, 'end'); say(e, 150, 885, T.flux, 34, P.ink, 'start'); say(e, 930, 885, fmt(phi(d), 0).replace('-', '−') + ' mWb', 44, P.main, 'end'); say(e, 150, 945, T.face, 30, P.main, 'start');
  cosineGraph(e, { top: 20, ticks: [-20, -10, 0, 10, 20].map(q => [q, String(q).replace('-', '−')]), xlabel: T.angleN, ylabel: T.fluxM, now: d, seen: [0, ...(s > 2.6 ? [60] : []), ...(s > 5.2 ? [90] : [])], all: seg(s, 8.6, 9.2), color: P.main }); faded(e, seg(s, 9.8, 10.2), () => { say(e, 1460, 912, 'Φ = B A cos θ', 46, P.main); say(e, 1460, 960, T.turn, 30, P.ink); }); return { d, phi: phi(d), through };
}
