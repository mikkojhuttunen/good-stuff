// Before the switch closes: the two voltages must be in step. Seen along with the grid, so the arrow of the grid stands still.
import { hand } from '../../../engine/grid.mjs';
import { curve } from '../../../engine/plot.mjs';
import { say, pair } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { sync, SLIP } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
const D0 = -210, RATE = 360 * SLIP, CLOSE = -D0 / RATE; export const keys = [0, 0.83, 3.4, CLOSE - 0.02, 9];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, C = [500, 545], R = 250, on = s >= CLOSE, d = on ? sync().at(s - CLOSE).d : ((D0 + RATE * Math.max(0, s)) * Math.PI) / 180, diff = 2 * Math.abs(Math.sin(d / 2));
  const ring = Array.from({ length: 73 }, (_, j) => [C[0] + R * Math.cos((j * Math.PI) / 36), C[1] + R * Math.sin((j * Math.PI) / 36)]); add(path(P, ring, { k, width: 3, op: 0.4 })); const up = Math.PI / 2, tip = a => [C[0] + R * Math.cos(a), C[1] - R * Math.sin(a)];
  if (diff > 0.12) add(path(P, [tip(up), tip(up + d)], { k, color: P.main, width: 7, dash: '14 10' })); add(hand(P, { x: C[0], y: C[1], r: R, angle: up, k, color: P.accent, o: e.o, width: 12 }), hand(P, { x: C[0], y: C[1], r: R, angle: up + d, k, color: dark(P.extra), o: e.o, width: 7 }));
  say(e, C[0] + 20, C[1] - R - 18, T.gridV, 32, P.accent); const g0 = tip(up + d); if (Math.cos(d) < -0.9) say(e, g0[0] + 34, g0[1] - 40, T.genV, 32, dark(P.extra), 'start'); else if (Math.cos(d) < 0.75) say(e, C[0] + (R + 50) * Math.cos(up + d), C[1] - (R + 50) * Math.sin(up + d) + 10, T.genV, 32, dark(P.extra), Math.cos(up + d) > 0.2 ? 'start' : Math.cos(up + d) < -0.2 ? 'end' : 'middle');
  const sx = 420, sy = 905; add(path(P, [[250, sy], [sx, sy]], { k, width: 6 }), path(P, [[sx + 130, sy], [sx + 330, sy]], { k, width: 6 }), path(P, [[sx, sy], on ? [sx + 130, sy] : [sx + 115, sy - 60]], { k, width: 8, color: on ? P.accent : P.main })); say(e, 230, sy + 10, T.genShort, 30, dark(P.extra), 'end'); say(e, sx + 350, sy + 10, T.gridShort, 30, P.accent, 'start');
  const g = pair(e, { end: 40, xticks: [0, 20, 40], xlabel: T.ms, top: { lim: [-1.15, 1.15], ticks: [], label: T.two }, low: { lim: [-2.2, 2.2], ticks: [], label: T.over } }), row = (tf, f, c, w, dash) => add(curve(Array.from({ length: 121 }, (_, i) => i / 3).map(u => [u, f((2 * Math.PI * u) / 20)]), tf, c, w, k, dash ? 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"' : ''));
  row(g.f.tf, Math.sin, P.accent, 8); row(g.f.tf, a => Math.sin(a + d), dark(P.extra), 5, true); row(g.v.tf, a => Math.sin(a) - Math.sin(a + d), P.main, 6); return { d: (d * 180) / Math.PI, diff, on };
}
