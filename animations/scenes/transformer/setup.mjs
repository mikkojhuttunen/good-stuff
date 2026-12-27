// School coils of 300, 600 and 1200 turns on an iron core (one drawn turn is a hundred), 6 V; a village line; the voltages of the Finnish grid.
import { transformer } from '../../engine/magnets.mjs';
import { alternating, battery, single, threePhase } from '../../engine/physics/transmission.mjs';
import { disc, cell, wire, coreFlux } from '../../engine/network.mjs';
export const U1 = 6, N1 = 600, CORE = { x: 520, y: 540, w: 440, h: 360 }, OFF = 0.04, ON = 0.05;
export const drive = t => (t < OFF ? alternating({ U: U1, N1, N2: 300 }, t) : battery({ U: U1, N1, N2: 300 }, t - ON)), TOP = (U1 * Math.SQRT2) / (N1 * 100 * Math.PI);
export const VILLAGE = [230, 2300, 23000].map(U => ({ U, ...single({ P: 1e4, U, R: 1 }) })), GRID = [400, 110, 20].map(U => ({ U, ...threePhase({ P: 1e8, U: 1000 * U, R: 2 }) }));
// The transformer with a source on the left and a meter on the right, or a lamp when load > 0 (its brightness).
export function bench(e, { n2, phi = 0, dc = false, open = false, load = 0 }) {
  const { P, o, k, add } = e, { x, y, w, h } = CORE, half = n => Math.min(h - 104 - 14, n * 17) / 2 + 3, a = half(6), b = half(n2), L = x - w / 2 - 53, R = x + w / 2 + 53;
  wire(e, open ? [[L, y - a + 6], [205, y - a + 6]] : [[L, y - a + 6], [140, y - a + 6], [140, y]]); if (open) { wire(e, [[158, y - a + 6], [140, y - a + 6], [140, y]]); wire(e, [[158, y - a + 6], [200, y - a - 24]], 6); } wire(e, [[140, y], [140, y + a], [L, y + a]]); wire(e, [[R, y - b + 6], [905, y - b + 6], [905, y + b], [R, y + b]]);
  add(transformer(P, o, { x: x * k, y: y * k, k, n1: 6, n2, w, h }).svg); coreFlux(e, { x, y, w, h, phi }); if (dc) cell(e, 140, y); else disc(e, 140, y, '~'); if (load) for (const r of [84, 64]) add('<circle cx="' + 905 * k + '" cy="' + y * k + '" r="' + r * k + '" fill="' + P.extra + '" fill-opacity="' + 0.22 * load + '"/>'); disc(e, 905, y, load ? 'X' : 'V');
}
