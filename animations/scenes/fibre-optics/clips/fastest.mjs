// The same mathematics elsewhere: an orienteer looks for the fastest way over a field and a marsh, and finds the law of refraction.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { ray, normal } from '../../../engine/refraction.mjs';
import { time, fastest } from '../../../engine/physics/optics/snell.mjs';
import { MARSH as Q, steps, D } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 5, 8.2, 12.2]; const best = fastest(Q), Z = 1.9, X0 = 250, Y0 = 270, YB = Y0 + Q.h1 * Z, straight = (Q.d * Q.h1) / (Q.h1 + Q.h2);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, x = steps(s, [straight, Q.d, best.x], [[3, 4.4], [5.8, 7.4]]), t = time(Q, x), go = seg(s, 0.8, 1.2), R = (y, h, f) => '<rect x="' + 110 * k + '" y="' + y * k + '" width="' + 880 * k + '" height="' + h * k + '" fill="' + f + '"/>';
  add(R(Y0 - 40, YB - Y0 + 40, mix(P.extra, P.ground, 0.25)), R(YB, 420, mix(P.accent, P.ground, 0.22))); say(e, 965, Y0 + 12, T.field, 32, P.ink, 'end'); say(e, 125, YB + 395, T.marsh, 32, P.ink, 'start'); const A = [X0, Y0], C = [X0 + x * Z, YB], B = [X0 + Q.d * Z, YB + Q.h2 * Z]; faded(e, seg(s, 9.6, 10), () => { normal(e, { x: C[0], y: YB, up: 170, down: 170 }); say(e, C[0] - 40, YB - 105, fmt(best.a, 0) + '°', 38, P.accent, 'end'); say(e, C[0] - 14, YB + 160, fmt(best.b, 0) + '°', 38, dark(P.extra), 'end'); }); if (go > 0) ray(e, [A, C, B], { width: 8, op: go, head: false }); add(dot(A.map(v => v * k), P.ink, k, 16), dot(B.map(v => v * k), P.ink, k, 16)); say(e, A[0] - 30, A[1] + 12, T.start, 34, P.ink, 'end'); say(e, B[0] + 32, B[1] + 12, T.goal, 34, P.ink, 'start'); if (!go) { for (const v of [straight, best.x, Q.d]) ray(e, [A, [X0 + v * Z, YB], B], { width: 5, op: 0.4, head: false, color: P.ink, dash: '4 13' }); say(e, 420, 640, '?', 70, P.main); }
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 540 * k, h: 440 * k, xlim: [80, 320], ylim: [250, 290], xlabel: T.cross, ylabel: T.secs, k, ticks: { x: [100, 200, 300].map(v => [v, String(v)]), y: [250, 260, 270, 280].map(v => [v, String(v)]) } }); add(g.axes); if (go > 0) { const lo = straight, hi = s < 4.4 ? x : Q.d; if (hi > lo + 1) add(curve(Array.from({ length: 80 }, (_, i) => lo + ((hi - lo) * i) / 79).map(q => [q, time(Q, q)]), g.tf, P.main, 5, k)); add(dot(g.tf([x, t]), P.main, k, 16)); say(e, 1740, 385, fmt(t, 0) + ' s', 48, P.main, 'end'); } faded(e, seg(s, 10, 10.4), () => say(e, 1470, 915, 'sin α / sin β = ' + fmt(Q.v1, 1) + ' / ' + fmt(Q.v2, 1) + ' = ' + fmt(Q.v1 / Q.v2, 1), 42, P.main)); return { times: [time(Q, straight), time(Q, Q.d), best.t], best };
}
