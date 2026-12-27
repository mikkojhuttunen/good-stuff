// Iron: domains turn into the field. Soft iron lets go, steel remembers, and heat makes both forget.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, rng } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { domains, facing, magnetisation, CURIE } from '../../../engine/physics/magnetism.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 5.8, 9, 12.6]; const NX = 8, NY = 5, D = domains(NX * NY, rng('domains')), KEEP = 0.85, state = (h, down, hot) => D.map(d => { const a = facing(d, h); return down < 0 ? a : d.hold < KEEP ? d.turn * hot : d.turn * Math.max(down, hot); }), UP = Array.from({ length: 81 }, (_, i) => (1.05 * i) / 80).map(h => [h, magnetisation(D.map(d => facing(d, h)))]), LEFT = magnetisation(state(1.05, 1, 0)), SOFT = UP.map(([h, m]) => [h, 1 - (1 - h / 1.05) ** 3 * 1]);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, h = s < 6.4 ? 0.5 * seg(s, 1.2, 2.8) + 0.55 * seg(s, 3.8, 5.4) : 1.05 * (1 - seg(s, 6.4, 8)), back = s >= 6.4 ? 1 - h / 1.05 : -1, hot = seg(s, 10, 11.8), A = state(h, back, hot), M = magnetisation(A), X = 130, Y = 320, cw = 106, ch = 98;
  A.forEach((a, i) => { const x = X + (i % NX) * cw, y = Y + Math.floor(i / NX) * ch, u = (a * Math.PI) / 180, c = Math.cos(u), g = 32; add('<rect x="' + x * k + '" y="' + y * k + '" width="' + cw * k + '" height="' + ch * k + '" fill="' + mix(mix(P.main, P.accent, (1 + c) / 2 < 0.5 ? 1 : 0), P.ground, 0.1 + 0.25 * Math.abs(c)) + '" stroke="' + mix(P.ink, P.ground, 0.45) + '" stroke-width="' + 3 * k + '"/>'); arrow(e, [x + cw / 2 - g * c, y + ch / 2 + g * Math.sin(u)], [x + cw / 2 + g * c, y + ch / 2 - g * Math.sin(u)], P.ink, 7); });
  if (hot > 0) add('<rect x="' + X * k + '" y="' + Y * k + '" width="' + NX * cw * k + '" height="' + NY * ch * k + '" fill="' + P.extra + '" fill-opacity="' + 0.35 * hot + '"/>'); if (h > 0.03) { arrow(e, [560 - 260 * h, 868], [560 + 260 * h, 868], P.accent, 11); say(e, 560, 925, T.outer, 34, P.accent); } else say(e, 560, 900, s > 8 ? (hot > 0 ? T.heated + ' ' + Math.round((20 + (CURIE + 10 - 20) * hot) / 10) * 10 + ' °C' : T.off) : T.off, 36, hot > 0 ? dark(P.extra) : P.ink);
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 1.1], ylim: [0, 1.1], xlabel: T.outer, ylabel: T.share, k, ticks: { x: [[0, '0']], y: [[0, '0'], [0.5, '50'], [1, '100']] } }); add(g.axes); const top = s < 6.4 ? h : 1.05; add(curve(UP.filter(p => p[0] <= top + 1e-9), g.tf, P.accent, 6, k)); if (back > 0) add(curve(Array.from({ length: 41 }, (_, i) => (back * i) / 40).map(b => [1.05 * (1 - b), magnetisation(state(0, b, 0))]), g.tf, P.main, 6, k)); if (hot > 0) add(curve([[0, LEFT], [0, M]], g.tf, dark(P.extra), 8, k)); add(dot(g.tf([h, M]), P.ink, k, 14));
  faded(e, seg(s, 8, 8.4), () => { const q = g.tf([0, LEFT]); say(e, q[0] / k + 130, q[1] / k - 62, T.steel, 32, P.main, 'start'); add(curve(SOFT, g.tf, P.ink, 4, k, 'stroke-dasharray="' + 10 * k + ' ' + 9 * k + '"')); say(e, g.tf([0.36, 0])[0] / k, g.tf([0, 0.2])[1] / k, T.soft, 32, P.ink, 'start'); }); return { M, LEFT, start: magnetisation(state(0, -1, 0)) };
}
