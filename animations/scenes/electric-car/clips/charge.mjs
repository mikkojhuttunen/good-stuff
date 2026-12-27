// The same 45.5 kWh (10 to 80 % of 65 kWh) with four powers.
import { car, station, cable, portOf } from '../../../engine/car.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { POWERS, minutes, NEED, CARS } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 }; const M = POWERS.map(minutes), STEPS = [[0.6, 2.4], [2.8, 4.4], [4.8, 6.6], [7, 8.8]];
export const keys = [0, 2.6, 4.6, 6.8, 9.2]; const time = s => { const T = [0, M[3], M[2], M[1], M[0]]; return STEPS.reduce((t, [a, b], i) => t + (T[i + 1] - T[i]) * seg(s, a, b), 0); };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = time(s), cx = 480, y = 700, K = 1.05, p = portOf('medium'), port = [(cx + p[0] * K) * k, (y + p[1] * K) * k], span = m => (m < 99.5 ? fmt(m, 0) + ' min' : fmt(m / 60, m < 600 ? 1 : 0) + ' h');
  add('<path d="M' + r1(110 * k) + ' ' + r1(y * k) + 'H' + r1(760 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>', station(P, o, { x: 175 * k, y: y * k, k: 1.05 * k, label: '100 kW' }), car(P, o, { x: cx * k, y: y * k, k: K * k, size: 'medium', cut: true, level: 0.1 + 0.7 * Math.min(1, t / M[3]) }), cable(P, o, [215 * k, (y - 120) * k], port, k));
  say(e, 435, 800, T.need, 34, P.ink); say(e, 435, 890, span(t), 76, dark(P.extra));
  POWERS.forEach((Pw, i) => { const yy = 320 + 165 * i, share = 0.1 + 0.7 * Math.min(1, t / M[i]), ok = t >= M[i] - 1e-6, w = 560; say(e, 880, yy, T.places[i], 34, P.ink, 'start'); add('<rect x="' + r1(880 * k) + '" y="' + r1((yy + 20) * k) + '" width="' + r1(w * k) + '" height="' + r1(48 * k) + '" rx="' + r1(8 * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/><rect x="' + r1(887 * k) + '" y="' + r1((yy + 27) * k) + '" width="' + r1((w - 14) * share * k) + '" height="' + r1(34 * k) + '" rx="' + r1(4 * k) + '" fill="' + (ok ? P.accent : P.extra) + '" fill-opacity=".65"/>'); say(e, 1470, yy + 58, fmt(100 * share, 0) + ' %', 40, P.ink, 'start'); if (ok) say(e, 1640, yy + 58, span(M[i]), 46, P.accent, 'start'); });
  return { t, need: NEED, share: POWERS.map((_, i) => 0.1 + 0.7 * Math.min(1, t / M[i])), full: CARS[1].E };
}
