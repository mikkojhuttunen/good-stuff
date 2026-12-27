// Three photons and silicon: too little energy, just enough, and more than enough.
import { photon as wave, electron } from '../../../engine/levels.mjs';
import { bands, hole } from '../../../engine/panel.mjs';
import { stack, baseline } from '../../../engine/bars.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { GAP } from '../../../engine/physics/solar.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.4, 3.2, 6, 9.2, 12.6]; const NM = [1300, 1000, 450], E = NM.map(l => 1239.842 / l), GO = [1.2, 3.8, 6.8], G = GAP.silicon, U = 165, Y = 770, X = 560;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, C = [P.main, mix(P.main, P.ink, 0.6), P.accent], top = bands(e, { x: 330, y: Y, w: 460, unit: U, E: G, depth: 80 }); say(e, 350, Y + 66, T.filled, 32, P.ink, 'start'); say(e, 350, top - 32, T.empty, 32, P.ink, 'start'); add('<path d="M' + 850 * k + ' ' + top * k + 'V' + Y * k + 'M' + 835 * k + ' ' + top * k + 'h' + 30 * k + 'M' + 835 * k + ' ' + Y * k + 'h' + 30 * k + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); say(e, 875, top + 26, fmt(G, 2) + ' eV', 38, P.main, 'start'); say(e, 875, top + 66, T.gap, 30, P.ink, 'start');
  for (const dx of [-170, -85, 85, 170]) add(electron(P, { x: X + dx, y: Y + 14, k, r: 13, op: 0.6 })); const stay = s < GO[1] + 1.1 || (s > 6.4 && s < GO[2] + 1.1), Ey = v => Y - v * U, y0 = Ey(0) + 14; if (stay) add(electron(P, { x: X, y: y0, k })); else hole(e, X, y0);
  if (s < 1) say(e, X, 480, '?', 90, P.main); NM.forEach((nm, i) => { const a = s - GO[i]; if (a <= 0) return; const x = Math.min(120 + a * 400, i ? 9999 : 1050), y = 716, amp = i === 0 ? 14 : i === 1 ? 18 : 30, show = (q, op) => add(wave(P, { x: q, y, k, nm: nm / 2.6, color: C[i], length: 150, amp, op })), end = i ? 2.7 : 2.4; if (i === 0 ? a < end : x < X - 10) show(x, 1); if (i && x > 480 && a < end) show(322, 0.45); if (a > 0.2 && a < end) say(e, 225, 775, nm + ' nm', 32, C[i]); });
  [1, 2].forEach(i => { const a = s - GO[i] - 1.1; if (a <= 0 || (i === 1 && s > 6.4)) return; const up = eio(Math.min(1, a / 0.35)), h = E[i] * up, fall = i === 2 ? eio(seg(a, 0.7, 1.7)) : eio(seg(a, 0.5, 0.8)), v = up < 1 ? h : E[i] - (E[i] - G) * fall; add(electron(P, { x: X, y: Ey(v) - 14, k })); if (i === 2 && fall > 0) { let d = ''; for (let j = 0; j < 4; j++) { const yy = Ey(E[2]) + 40 + 58 * j; if (yy < Ey(v) - 10) d += 'M' + (X + 40) * k + ' ' + yy * k + 'q' + 14 * k + ' ' + -16 * k + ' ' + 28 * k + ' 0t' + 28 * k + ' 0t' + 28 * k + ' 0'; } add('<path d="' + d + '" fill="none" stroke="' + P.main + '" stroke-width="' + 5 * k + '" opacity="' + (1 - 0.6 * seg(a, 2.4, 3)) + '"/>'); say(e, X + 145, Ey(2) + 10, T.heat, 36, P.main, 'start'); } });
  const X1 = 1230, B = 770, V = 150; say(e, 1490, 290, T.bars, 32, P.ink); add(baseline(P, 1180 * k, 1800 * k, B * k, k)); NM.forEach((nm, i) => faded(e, seg(s, GO[i] + 1.4, GO[i] + 1.8), () => { const x = X1 + 200 * i, use = i ? G : 0; add(stack(x * k, B * k, 110 * k, [{ v: use, fill: P.extra, edge: P.ink }, { v: i ? E[i] - G : 0, fill: P.main, edge: P.ink, op: 0.6 }, { v: i ? 0 : E[0], fill: mix(P.ink, P.ground, 0.15), edge: P.ink }], V, k)); say(e, x + 55, B - E[i] * V - 18, fmt(E[i], 2), 36, P.ink); say(e, x + 55, B + 44, nm + ' nm', 30, C[i]); say(e, x + 55, B + 84, T.fate[i], 28, P.ink); })); faded(e, seg(s, 11, 11.4), () => { say(e, 1490, 920, T.each, 36, dark(P.extra)); }); return { E, G };
}
