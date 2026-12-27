// The ski holiday: 800 km to Lapland in the cold, charging at 50 kW from 10 to 80 %. The bigger battery stops less often but does not charge for a shorter time.
import { car, station, cable, portOf } from '../../../engine/car.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { r1 } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { CARS, LAPLAND, TRIPS } from '../setup.mjs';

const H = 1.35; export const spec = { dur: 11, t0: 0.5, slow: 1 };   // hours shown in a second
export const keys = [0, 2.8 / H, 6 / H, 10 / H, 12.6 / H]; const X = 640, W = 760, ROW = [255, 480, 705];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s * H, 0, 12.6), out = [];
  CARS.forEach((c, i) => {
    const q = TRIPS[i].at(t), y = ROW[i], road = y + 165, K = 0.6, cx = 400, p = portOf(c.size), end = i === 2, col = [P.accent, P.main, P.extra][i]; out.push(q);
    add('<path d="M' + r1(110 * k) + ' ' + r1(road * k) + 'H' + r1(550 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'); if (q.charging) add(station(P, o, { x: 160 * k, y: road * k, k: 0.55 * k })); add(car(P, o, { x: cx * k, y: road * k, k: K * k, size: c.size, cut: true, level: q.s, turn: (q.km * 0.9) % (2 * Math.PI) })); if (q.charging) add(cable(P, o, [184 * k, (road - 62) * k], [(cx + p[0] * K) * k, (road + p[1] * K) * k], 0.7 * k));
    const g = plot(P, o, { x: X * k, y: (y + 30) * k, w: W * k, h: 130 * k, xlim: [0, LAPLAND], ylim: [0, 1.08], xlabel: '', ylabel: i ? '' : T.level, k, ticks: { x: [0, 200, 400, 600, 800].map(v => [v, end ? String(v) : '']), y: [[0.1, '10 %'], [0.8, '80 %']] } });
    add(g.axes, curve(TRIPS[i].path(t).map(a => [a.km, a.s]), g.tf, col, 5, k), dot(g.tf([q.km, q.s]), P.ink, k));
    say(e, 1460, y + 75, q.stops + ' ' + (q.stops === 1 ? T.stop : T.stops), 38, P.ink, 'start'); say(e, 1460, y + 128, T.charged + ' ' + hours(q.min), 38, dark(col), 'start');
  });
  say(e, X, 962, T.south, 28, P.ink); say(e, X + W, 962, T.lapland, 28, P.ink); say(e, X + W / 2, 962, T.dist, 28, P.ink); say(e, 1460, 245, T.clock + ' ' + fmt(t, 1) + ' h', 38, P.ink, 'start');
  return { t, stops: out.map(q => q.stops), min: out.map(q => q.min), km: out.map(q => q.km), s: out.map(q => q.s) };
}
const hours = m => { const v = Math.round(m); return v < 60 ? v + ' min' : Math.floor(v / 60) + ' h ' + (v % 60 ? (v % 60) + ' min' : ''); };
