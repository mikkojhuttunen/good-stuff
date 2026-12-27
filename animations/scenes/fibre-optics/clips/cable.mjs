// The sea cable from Helsinki to Rostock: how long the light takes and how much of it is left.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { glass } from '../../../engine/refraction.mjs';
import { delay, left } from '../../../engine/physics/optics/snell.mjs';
import { KM, LOSS, NG } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 3.4, 6.2, 9, 12.4]; const A = [200, 420], B = [930, 420], DEEP = 610;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, at = u => { const x = A[0] + (B[0] - A[0]) * u; return [x, A[1] + 20 + (DEEP - A[1] - 20) * Math.sqrt(Math.max(0, Math.sin(Math.PI * u)))]; }, u = seg(s, 0.8, 3), ms = 1000 * delay(NG, KM * 1000), pts = Array.from({ length: 61 }, (_, i) => at(i / 60)), path = p => 'M' + p.map(q => (q[0] * k).toFixed(1) + ' ' + (q[1] * k).toFixed(1)).join('L');
  add('<path d="M' + 110 * k + ' ' + 400 * k + 'H' + 1020 * k + 'V' + 670 * k + 'H' + 110 * k + 'Z" fill="' + mix(P.extra, P.ground, 0.35) + '"/><rect x="' + 205 * k + '" y="' + 396 * k + '" width="' + 720 * k + '" height="' + 58 * k + '" fill="' + P.ground + '"/><path d="M' + 205 * k + ' ' + 450 * k + 'Q' + 235 * k + ' ' + 580 * k + ' ' + 330 * k + ' ' + 632 * k + 'H' + 800 * k + 'Q' + 895 * k + ' ' + 580 * k + ' ' + 925 * k + ' ' + 450 * k + 'Z" fill="' + glass(P) + '"/><path d="' + path(pts) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 6 * k + '"/>');
  say(e, 160, 370, 'Helsinki', 36, P.ink); say(e, 965, 370, 'Rostock', 36, P.ink); say(e, 560, 540, KM + ' km', 38, P.ink); add(dot(at(u).map(v => v * k), P.main, k, 17)); faded(e, seg(s, 0.6, 0.8), () => { say(e, 160, 750, T.time, 38, P.ink, 'start'); say(e, 1000, 750, fmt(ms * u, 1) + ' ms', 48, P.main, 'end'); }); faded(e, seg(s, 9.6, 10), () => { for (let km = 100; km < KM; km += 100) { const [x, y] = at(km / KM); add('<path d="M' + (x - 11) * k + ' ' + (y - 14) * k + 'L' + (x + 13) * k + ' ' + y * k + 'L' + (x - 11) * k + ' ' + (y + 14) * k + 'Z" fill="' + P.accent + '" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '"/>'); } say(e, 160, 885, T.amps, 36, P.accent, 'start'); say(e, 160, 950, T.speed, 36, P.ink, 'start'); });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [0, 320], ylim: [-6.4, 0.4], xlabel: T.km, ylabel: T.left, k, ticks: { x: [0, 100, 200, 300].map(v => [v, String(v)]), y: [[0, '100 %'], [-1, '10 %'], [-2, '1 %'], [-4, fmt(0.01, 2) + ' %'], [-6, fmt(0.0001, 4) + ' %']] } }), L = km => Math.log10(left(LOSS, km)), saw = seg(s, 9.6, 11.4) * 310, fall = 100 * seg(s, 4, 5.4) + 210 * seg(s, 7, 8.4); add(g.axes); if (fall > 0) { add(curve([[0, 0], [fall, L(fall)]], g.tf, P.main, 6, k)); for (const km of [50, 100, 300]) if (fall >= km) add(dot(g.tf([km, L(km)]), P.main, k, 14)); } if (saw > 0) { const z = [[0, 0]]; for (let a = 0; a < saw; a += 100) { const b = Math.min(saw, a + 100); z.push([b, L(b - a)]); if (b - a === 100 && saw > b) z.push([b, 0]); } add(curve(z, g.tf, P.accent, 6, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); } faded(e, seg(s, 10.6, 11), () => say(e, 1610, 322, T.ampWord, 32, P.accent)); faded(e, seg(s, 5.2, 5.6), () => { say(e, 160, 820, T.why, 36, P.main, 'start'); }); faded(e, seg(s, 5.2, 5.6), () => say(e, 1225, 735, T.loss, 30, P.ink, 'start')); return { ms, at50: left(LOSS, 50), at100: left(LOSS, 100), at300: left(LOSS, 300) };
}
