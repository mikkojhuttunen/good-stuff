// Earth without its warm blanket: sunlight in, infrared out, and a temperature where the two are equal.
import { ground, beam } from '../../../engine/atmosphere.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded, minus } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { Q, MEAN, BACK, C, coldStart, radiated, TE } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.6, 3.4, 5, 8.6]; const RATE = 4.2;   // years shown in one second

export function draw(e) {
  const { P, k, T, s, add, fmt, dark, o } = e, t = coldStart(Math.max(0, s - 2.4) * RATE), out = radiated(t);
  add(beam(P, { x: 250, y1: 280, y2: 790, value: MEAN, k, color: P.extra })); say(e, 215, 330, fmt(MEAN, 0), 40, dark(P.extra), 'end'); say(e, 215, 368, 'W/m²', 26, dark(P.extra), 'end');
  faded(e, seg(s, 0.8, 1.3), () => { add(beam(P, { x: 300, x2: 440, y1: 770, y2: 290, value: BACK, k, color: P.extra })); say(e, 470, 330, fmt(BACK, 0), 40, dark(P.extra), 'start'); say(e, 470, 368, T.back, 26, dark(P.extra), 'start'); }); faded(e, seg(s, 2, 2.4), () => { add(beam(P, { x: 740, y1: 790, y2: 290, value: out, k, color: P.main, wavy: true })); say(e, 790, 330, fmt(out, 0), 40, P.main, 'start'); say(e, 790, 368, T.infra, 26, P.main, 'start'); });
  add(ground(P, { x: 110, y: 800, w: 780, k, ice: 1 })); say(e, 500, 935, fmt(C(t), 0).replace('-', '−') + ' °C', 60, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [-80, 40], ylim: [0, 450], xlabel: T.temp, ylabel: T.flux, k, ticks: { x: [-80, -40, 0, 40].map(v => [v, minus(o, v)]), y: [100, 200, 300, 400].map(v => [v, String(v)]) } }); add(g.axes);
  add(curve([[-80, Q], [40, Q]], g.tf, P.extra, 5, k)); say(e, 1190, 565, T.sunIn + ' ' + fmt(Q, 0), 30, dark(P.extra), 'start'); if (s > 1.9) add(curve(Array.from({ length: 53 }, (_, i) => -80 + 2 * i).map(c => [c, radiated(c + 273.15)]), g.tf, P.main, 5, k, 'stroke-opacity=".45"'), dot(g.tf([C(t), out]), P.main, k)); if (s > 1.9) say(e, 1640, 365, T.earthOut, 30, P.main, 'end');
  if (s > 7.4) add(dotted([g.tf([C(TE), Q]), g.tf([C(TE), 0])], P.ink, k)); return { T: C(t), out, in: Q, back: BACK };
}
