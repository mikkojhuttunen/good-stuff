// Venus and the Earth side by side: Venus takes in less sunlight, and is far hotter.
import { ground, beam } from '../../../engine/atmosphere.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { PLANETS, C } from '../setup.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 2, 4, 6, 8.2];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, col = dark(P.extra), deg = T => (T < 0 ? '−' : '+') + fmt(Math.abs(T), 0) + ' °C';
  PLANETS.forEach((q, i) => { const x = i ? 1060 : 110; say(e, x + 375, 262, [T.venus, T.earth][i], 44, P.ink); add(beam(P, { x: x + 130, y1: 300, y2: 690, value: q.mean, k, color: P.extra })); say(e, x + 210, 345, fmt(q.mean, 0), 40, col, 'start');
    faded(e, seg(s, 1, 1.6), () => { add(beam(P, { x: x + 330, x2: x + 430, y1: 680, y2: 300, value: q.back, k, color: P.extra })); say(e, x + 500, 345, fmt(q.back, 0), 40, col, 'start'); say(e, x + 500, 383, T.back, 28, col, 'start'); say(e, x + 500, 470, T.stays, 30, P.ink, 'start'); say(e, x + 500, 520, fmt(q.take, 0) + ' W/m²', 44, P.accent, 'start'); });
    add(ground(P, { x, y: 710, w: 750, k, color: i ? null : mix(P.extra, P.main, 0.6) })); faded(e, seg(s, 3, 3.6), () => { say(e, x + 180, 850, T.computed, 32, P.ink); say(e, x + 180, 915, deg(C(q.Te)), 56, P.accent); }); faded(e, seg(s, 5, 5.6), () => { say(e, x + 560, 850, T.real, 32, P.ink); say(e, x + 560, 915, deg(C(q.Ts)), 56, P.main); }); faded(e, seg(s, 7, 7.6), () => { say(e, x + 500, 590, T.pressure, 30, P.ink, 'start'); say(e, x + 500, 640, i ? '1 bar' : '92 bar', 44, P.ink, 'start'); }); });
  return { take: PLANETS.map(q => q.take), Te: PLANETS.map(q => C(q.Te)), Ts: PLANETS.map(q => C(q.Ts)) };
}
