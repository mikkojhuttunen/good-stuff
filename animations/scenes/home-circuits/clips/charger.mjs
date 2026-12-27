// Beyond the core course: diodes turn alternating voltage into one direction, a capacitor fills the gaps.
import { plot, curve } from '../../../engine/plot.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { drawPart } from '../../../engine/circuit.mjs';
import { dotted } from '../../../engine/board.mjs';
import { wave, rectified, CHARGER } from '../../../engine/physics/safety.mjs';
import { choices, stroke } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const END = 0.06;
export function draw(e) {
  const { P, o, k, T, s, add, fmt, dark } = e, rows = [[330, 0, t => wave(t), P.ink, T.ac], [500, 4.6, t => rectified(t, 'one'), P.accent, T.one], [670, 8.8, t => rectified(t, 'four'), P.main, T.four], [840, 13, t => rectified(t, 'smooth'), dark(P.extra), T.smooth]]; let lo = 99; for (let t = 0.02; t < 0.04; t += 1e-4) lo = Math.min(lo, rectified(t, 'smooth'));
  rows.forEach(([y, from, f, c, name], i) => faded(e, i ? seg(s, from, from + 0.4) : 1, () => { const u = i ? seg(s, from + 0.2, from + 2) : 1, tf = ([t, v]) => [(640 + (t / END) * 740) * k, (y - v * 6) * k], pts = Array.from({ length: Math.max(2, Math.round(600 * u) + 1) }, (_, j) => (j / 600) * END).map(t => [t, f(t)]); add(dotted([tf([0, 0]), tf([END, 0])], P.ink, k, 3)); if (i > 2) add(curve(Array.from({ length: 601 }, (_, j) => (j / 600) * END).map(t => [t, rectified(t, 'four')]), tf, P.main, 3, k, 'stroke-opacity=".4"')); add(curve(pts, tf, c, 6, k)); say(e, 290, y - 8, name, 32, c, 'start'); const Q = [180 * k, (y - 20) * k]; if (i === 0) add(drawPart(P, o, 'generator', { x: Q[0], y: Q[1], k, lead: 60 })); if (i === 1) add(drawPart(P, o, 'diode', { x: Q[0], y: Q[1], k, lead: 60 })); if (i === 2) for (const a of [-1, 1]) for (const b of [-1, 1]) add(drawPart(P, o, 'diode', { x: Q[0] + a * 36 * k, y: Q[1] + b * 30 * k, k: 0.7 * k, lead: 36 })); if (i === 3) add(drawPart(P, o, 'capacitor', { x: Q[0], y: Q[1], k, lead: 60 })); }));
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.charger, 330, 560); faded(e, seg(s, 16.8, 17.4), () => say(e, 640, 920, T.range + ' ' + fmt(lo, 1) + '–' + fmt(CHARGER.peak - 1.4, 1) + ' V', 36, dark(P.extra), 'start')); return { lo, hi: CHARGER.peak - 1.4 };
}
