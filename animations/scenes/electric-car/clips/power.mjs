// How much is 100 kW? Counted in hob plates of 2 kW, and in kilometres of driving gained in an hour.
import { hotplate } from '../../../engine/car.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { POWERS, PLATE, gained } from '../setup.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.4, 6.4, 8.6]; const AT = [0.8, 2.8, 4.8, 6.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, W = AT.reduce((a, t, i) => a + (POWERS[i] - (POWERS[i - 1] || 0)) * eio(seg(s, t, t + 1.4)), 0), n = W / PLATE;
  for (let i = 0; i < 50; i++) add(hotplate(P, o, { x: (160 + (i % 10) * 82) * k, y: (380 + Math.floor(i / 10) * 86) * k, k, r: 34, on: clamp(n - i, 0, 1) }));
  say(e, 530, 850, n ? fmt(n + 1e-9, n < 9.95 ? 1 : 0) + ' × 2 kW' : '? × 2 kW', 52, P.main); say(e, 530, 900, T.plates, 30, P.ink); const X = 1200;
  if (n) { say(e, X, 380, T.power, 34, P.ink, 'start'); say(e, X, 460, fmt(W, W < 10 ? 1 : 0) + ' kW', 72, P.main, 'start'); say(e, X, 600, T.gain, 34, P.ink, 'start'); say(e, X, 680, fmt(gained(W), 0) + ' km', 72, P.accent, 'start'); say(e, X, 740, T.gainNote, 28, P.ink, 'start'); 
  }
  return { W, n, km: gained(W) };
}
