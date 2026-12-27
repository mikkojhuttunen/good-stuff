// Four times the rows, twice the spread, and always the same curve.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { pegs } from '../../../engine/ballboard.mjs';
import { binomial, deviation, fall, rng, gaussianPdf } from '../../../engine/physics/chance.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8, 12.4]; const NS = [4, 16, 64], AT = [0.8, 3.4, 6], ZOOM = [80, 24, 7.4], CX = [[430, 215, 165], [640, 640, 300], [710, 710, 710]], FLOOR = 780, WALKS = NS.map((n, i) => { const r = rng(40 + i); return Array.from({ length: 14 }, () => fall(n, r)); });

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, C = [dark(P.extra), P.accent, P.main], dash = i => ['', 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"', 'stroke-dasharray="' + 3 * k + ' ' + 11 * k + '"'][i];
  const u = seg(s, 3.1, 3.7), v = seg(s, 5.7, 6.3), mid = q => q[0] + (q[1] - q[0]) * u + (q[2] - q[1]) * v, Z = Math.exp(mid(ZOOM.map(Math.log)));
  NS.forEach((n, i) => faded(e, i ? seg(s, AT[i] + 0.3, AT[i] + 0.7) : 1, () => { const x = mid(CX[i]), L = n * Z, y = FLOOR - L; add('<path d="M' + x * k + ' ' + y * k + 'L' + (x - L / 2) * k + ' ' + FLOOR * k + 'H' + (x + L / 2) * k + 'Z" fill="' + mix(P.ink, P.ground, 0.08) + '" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '"/>'); if (i === 0 && Z > 20) pegs(e, { x, y, n, dx: Z, dy: Z, r: Z / 11 }); let d = ''; for (const w of WALKS[i]) { let q = 0; d += 'M' + (x * k).toFixed(1) + ' ' + (y * k).toFixed(1); w.forEach((c, j) => { q += c ? 0.5 : -0.5; d += 'L' + ((x + q * Z) * k).toFixed(1) + ' ' + ((y + (j + 1) * Z) * k).toFixed(1); }); } add('<path d="' + d + '" fill="none" stroke="' + C[i] + '" stroke-opacity=".55" stroke-width="' + 2.5 * k + '" stroke-linejoin="round"/>'); const w = deviation(n) * Z; if (s > AT[i] + 0.4) add('<path d="M' + (x - w) * k + ' ' + (FLOOR + 18) * k + 'H' + (x + w) * k + '" stroke="' + C[i] + '" stroke-width="' + 10 * k + '"/>'); say(e, x, y - 20, n + ' ' + T.rows, 30, P.ink); say(e, x, FLOOR + 66, s > AT[i] + 0.4 ? '± ' + fmt(deviation(n), 0) : '?', 40, C[i]); })); faded(e, seg(s, 1.2, 1.6), () => say(e, 560, 915, T.define, 34, P.ink));
  const m = seg(s, 9, 10.2), box = { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, k }, g = plot(P, o, { ...box, xlim: [-13, 13], ylim: [0, 42], xlabel: T.from, ylabel: T.chance, ticks: { x: [-10, -5, 0, 5, 10].map(v => [v, String(v).replace('-', '−')]), y: [0, 20, 40].map(v => [v, String(v)]) } }), h = plot(P, o, { ...box, xlim: [-3.5, 3.5], ylim: [0, 0.46], xlabel: T.inUnits, ylabel: T.scaled, ticks: { x: [-3, -2, -1, 0, 1, 2, 3].map(v => [v, String(v).replace('-', '−')]), y: [] } }); faded(e, 1 - 2 * m, () => add(g.axes)); faded(e, 2 * m - 1, () => { add(h.axes); add(curve(Array.from({ length: 121 }, (_, i) => -3.5 + (7 * i) / 120).map(x => [x, gaussianPdf(x, 0, 1)]), h.tf, P.ink, 3, k)); });
  NS.forEach((n, i) => { if (s < AT[i] + 0.4) return; const d = deviation(n), pts = []; for (let j = 0; j <= n; j++) { const u = j - n / 2; if (Math.abs(u) > 13 || Math.abs(u) / d > 3.5) continue; const p = binomial(n, j), a = g.tf([u, 100 * p]), b = h.tf([u / d, p * d]); pts.push([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]); } faded(e, seg(s, AT[i] + 0.4, AT[i] + 0.8), () => { if (m < 1) add(curve(pts, q => q, C[i], 4, k, dash(i))); for (const q of pts) add(dot(q, C[i], k, i === 2 ? 6 : 9)); }); }); faded(e, seg(s, 10.4, 10.8), () => say(e, 1460, 915, T.rule, 40, P.main)); return { d: NS.map(n => deviation(n)) };
}
