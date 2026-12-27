// Too much wind: the electricity heats stone or water, and the heat goes to the district heating.
import { turbine as mill } from '../../../engine/grid.mjs';
import { silo, house } from '../../../engine/plants.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { SAND, BOILERS, perTonne, warming } from '../../../engine/physics/turbines.mjs';
import { farm } from './together.mjs';
import { space } from '../../power-grid/setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0.6, 2.8, 5, 7.2, 9.4, 12]; const SURPLUS = (() => { let s = 0; for (let h = 0; h < 168; h += 0.05) s += Math.max(0, farm(h) - 190) * 0.05; return s; })();

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, u = Math.max(0, s), calm = seg(s, 10.2, 10.8), blow = 1 - calm, warm = seg(s, 0.8, 5) - 0.3 * seg(s, 6, 12.5), Y = 800, U = 850, angle = -(u < 10.2 ? u : 10.2 + (u - 10.2) * 0.12) * 1.05, boil = seg(s, 7.8, 8.4);
  const run = (a, b, on, c) => { add(path(P, [[a, U], [b, U]], { k, color: c, width: 9, op: 0.35 })); if (on > 0) for (let i = 0, n = Math.max(2, Math.round((b - a) / 45)); i < n; i++) { const x = a + ((((i / n) * (b - a) + u * 90) % (b - a)) + (b - a)) % (b - a); add('<circle cx="' + (x * k).toFixed(1) + '" cy="' + (U * k).toFixed(1) + '" r="' + (7 * k).toFixed(1) + '" fill="' + c + '" fill-opacity="' + on.toFixed(2) + '"/>'); } };
  add(path(P, [[200, Y], [200, U]], { k, color: P.accent, width: 9, op: 0.35 }), path(P, [[470, Y], [470, U]], { k, color: P.main, width: 9, op: 0.35 })); run(200, 400, blow, P.accent); run(470, 930, seg(s, 5.4, 5.9), P.main); add(path(P, [[400, Y], [400, U]], { k, color: P.accent, width: 9, op: 0.35 }), path(P, [[110, Y], [960, Y]], { k, width: 4 }), mill(P, { x: 200, y: Y, h: 330, k, angle }), silo(P, { x: 435, y: Y, w: 200, h: 290, k, warm })); for (const x of [750, 855, 930].slice(0, 2)) add(house(P, { x: x + 20, y: Y, w: 90, k, warm: seg(s, 5.9, 6.6) }));
  faded(e, boil, () => { add('<rect x="' + 580 * k + '" y="' + 670 * k + '" width="' + 100 * k + '" height="' + 130 * k + '" rx="' + 14 * k + '" fill="' + (P.lens || P.accent) + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>', path(P, [[600, 760], [615, 735], [630, 760], [645, 735], [660, 760]], { k, color: P.main, width: 6 })); say(e, 630, 650, T.boiler, 28, P.ink); });
  say(e, 435, 485, T.sand, 30, P.ink); say(e, 235, 905, T.electricity, 28, P.accent); say(e, 740, 905, T.heatNet, 28, P.main); const row = (i, t, a, b, c) => faded(e, seg(s, t, t + 0.5), () => { say(e, 1080, 320 + 130 * i, a, 30, P.ink, 'start'); say(e, 1080, 374 + 130 * i, b, 42, c, 'start'); });
  row(0, 0, T.surplus, T.about + ' ' + space(Math.round(SURPLUS / 10) * 10) + ' MWh', P.accent); row(1, 2, T.tonne + ' ' + Math.round(warming(SAND) / 10) * 10 + ' °C', fmt(perTonne(SAND), 0) + ' kWh', P.main); row(2, 4.2, T.store, '2000 t: ' + fmt(SAND.E / 3.6e9, 0) + ' MWh', P.main); row(3, 8, T.boilers, T.about + ' ' + space(BOILERS / 1e6) + ' MW', P.accent); return { surplus: SURPLUS, tonne: perTonne(SAND), warm: warming(SAND), days: SAND.E / SAND.P / 86400 };
}
