// A source that is switched on and off: slowly the capacitor follows, quickly it only sees the mean. The law of the slope still holds.
import { curve } from '../../../engine/plot.mjs';
import { drawPart } from '../../../engine/circuit.mjs';
import { seg, r1 } from '../../../engine/core.mjs';
import { pair, trace, say, rich, faded } from '../../../engine/pair.mjs';
import { currentArrow } from '../draw.mjs';
import { switched, END_SW, SLOW_T, FAST_T, E0 } from '../setup.mjs';

export const spec = { dur: 15, t0: 0.5, slow: 1 };
export const keys = [0, 3, 6, END_SW, 13.6]; const A = switched(SLOW_T), B = switched(FAST_T);

const wave = (T, t) => { const p = [[0, E0]]; for (let x = T / 2, i = 1; x <= t + 1e-9; x += T / 2, i++) p.push([x, i % 2 ? E0 : 0], [x, i % 2 ? 0 : E0]); p.push([t, p.at(-1)[1]]); return p; };
export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, dark, clamp } = e, t = clamp(s, 0, END_SW), last = seg(s, 12.2, 12.8), g = pair(e, { end: END_SW, xticks: [0, 3, 6, 9, 12], xlabel: T.time, top: { lim: [0, 10], ticks: [0, 4.5, 9], label: T.slowSw }, low: { lim: [0, 10], ticks: [0, 4.5, 9], label: T.fastSw } });
  [[A, SLOW_T, g.f, 310, P.accent], [B, FAST_T, g.v, 600, P.main]].forEach(([f, per, G, y, c]) => {
    const m = f(t); if (t > 0.01) add(curve(wave(per, t), G.tf, P.ink, 2, k, 'stroke-opacity=".45"')); trace(e, G.tf, q => f(q).u, t, c, { step: 0.02 });
    // A changeover switch: the resistor is joined to the battery (up) or to the plain wire (down), so the circuit is always closed.
    const on = m.e > 0, X = [180, 300, 420, 700], w = d => '<path d="' + d.map(([a, ...r]) => 'M' + [a, ...r].map(p => r1(p[0] * k) + ' ' + r1(p[1] * k)).join('L')).join('') + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>', ring = (x, yy) => '<circle cx="' + r1(x * k) + '" cy="' + r1(yy * k) + '" r="' + r1(6 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>';
    add(w([[[X[0], y - 35], [X[1], y - 35]], [[X[1], y + 35], [X[1], y + 190]], [[X[0], y + 190], [X[3], y + 190]], [[X[2], y], [X[1] + 4, y + (on ? -35 : 35)]]]), drawPart(P, o, 'battery', { x: X[0] * k, y: (y + 77.5) * k, k, lead: 112.5, turn: -90 }), drawPart(P, o, 'resistor', { x: 560 * k, y: y * k, k, lead: 140 }), drawPart(P, o, 'capacitor', { x: X[3] * k, y: (y + 95) * k, k, lead: 95, turn: 90, charge: m.u / E0 }), ring(X[1], y - 35), ring(X[1], y + 35), ring(X[2], y));
    say(e, 104, y + 90, '9 V', 32, P.ink); say(e, 755, y + 108, fmt(m.u, 1) + ' V', 40, c, 'start'); currentArrow(e, 665, y + (m.i > 0 ? 20 : 78), Math.abs(m.i) * 1000, { down: m.i > 0, full: 62 });
  });
  faded(e, last, () => { say(e, 480, 855, 'Δu/Δt = (e − u)/RC', 48, P.main); say(e, 480, 895, T.always, 30, P.main); rich(e, 480, 950, ['u = E (1 − e', ['−t/RC'], '): ' + T.steadyOnly], 32, dark(P.extra)); });
  return { slow: A(t).u, fast: B(t).u };
}
