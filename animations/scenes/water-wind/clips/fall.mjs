// Falling water: from one cubic metre to 192 megawatts.
import { hydro } from '../../../engine/plants.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { IMATRA, G, WATER, flowFor, water } from '../../../engine/physics/turbines.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.4, 6.8, 9.4]; const Q = Math.round(flowFor(IMATRA.P, IMATRA.h) / 100) * 100;
export const dam = (e, { drop = 330, flow = 1, phase, turn }) => { const h = hydro(e.P, { x: 440, y: 745, k: e.k, drop, flow, phase, turn }); e.add(h.svg); return h; };
export const height = (e, h, label) => { const { P, k, add } = e, x = 890; add(path(P, [[470, h.top], [x + 20, h.top]], { k, width: 2.5, dash: '6 8' }), path(P, [[x, h.top + 4], [x, h.bottom - 4]], { k, color: P.main, width: 5 }), path(P, [[x - 9, h.top + 20], [x, h.top + 4], [x + 9, h.top + 20]], { k, color: P.main, width: 5 }), path(P, [[x - 9, h.bottom - 20], [x, h.bottom - 4], [x + 9, h.bottom - 20]], { k, color: P.main, width: 5 })); say(e, x + 16, (h.top + h.bottom) / 2 + 12, label, 36, P.main, 'start'); };

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, u = Math.max(0, s), h = dam(e, { phase: u * 150, turn: u * 3 }); height(e, h, '24 m'); say(e, h.generator[0], h.generator[1] + 14, 'G', 44, P.ink); say(e, 690, h.generator[1] + 10, T.gen, 28, P.ink, 'start'); say(e, 280, h.top - 24, T.upper, 28, P.accent); say(e, 625, 930, T.runner, 28, P.main);
  const E = WATER * G * IMATRA.h, row = (i, t0, a, b, c) => faded(e, seg(s, t0, t0 + 0.5), () => { say(e, 1080, 340 + 125 * i, a, 30, P.ink, 'start'); say(e, 1080, 392 + 125 * i, b, 44, c, 'start'); });
  row(0, 0.8, T.cube, T.fallen + ' ' + fmt(E / 1000, 0) + ' kJ', P.accent); row(1, 3, T.flow, Q + ' m³/s: ' + fmt((Q * E) / 1e6, 0) + ' MW', P.accent); row(2, 5.2, T.loss, fmt(water({ Q, h: 24 }) / 1e6, 0) + ' MW', P.main); row(3, 7.8, T.rule, 'P = ηρgQh', P.main); return { E, Q, raw: (Q * E) / 1e6, P: water({ Q, h: 24 }) / 1e6 };
}
