// Shared by the clips: the three columns resistor, coil, capacitor, and the runs of the grid.
import { drawPart } from '../../engine/circuit.mjs';
import { path } from '../../engine/orbits.mjs';
import { say } from '../../engine/pair.mjs';
import { balance } from '../../engine/physics/acpower.mjs';
export const KIND = ['resistor', 'coil', 'capacitor'], CX = [340, 960, 1580], turnAt = s => 0.6 + 0.9 * Math.max(0, s);   // columns; angle of the voltage arrow in the slowed picture
export const symbol = (e, i, y) => { const { P, o, k, T, add } = e, x = CX[i]; add(path(P, [[x - 150, y], [x - 80, y]], { k, width: 5 }), path(P, [[x + 80, y], [x + 150, y]], { k, width: 5 }), drawPart(P, o, KIND[i], { x: x * k, y: y * k, k, lead: 80, look: 'symbol' })); say(e, x, y - 52, T.names[i], 36, P.ink); };
export const wavePath = (P, k, x, y, w, h, f, o = {}) => path(P, Array.from({ length: 121 }, (_, i) => [x - w / 2 + (w * i) / 120, y - h * f((i / 120) * 4 * Math.PI)]), { k, ...o });   // two periods
let run = null; export const grid = () => (run ??= balance({ steps: [[30, 300], [210, -400]] }));
