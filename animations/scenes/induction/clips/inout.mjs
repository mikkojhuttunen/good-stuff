// In, wait, out: a magnet at rest gives no voltage, however large the flux is.
import { MOVES, run } from '../setup.mjs';
import { rig, graphs, traces, tangent, points, readout, turnsNote } from '../draw.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
const R = run('inout'), END = 9;
export const keys = [0, R.rise.t, 4.3, R.fall.t, END];

export function draw(e) {
  const t = e.clamp(e.s, 0, END), g = graphs(e, { end: END }), m = traces(e, g, { R, t });
  tangent(e, g, m, END); points(e, g, m); e.add(rig(e, { x: 520, y: 430, m, meter: 730 }).svg); readout(e, m); turnsNote(e);
  return { z: MOVES.inout(t), flux: m.flux, u: m.u, slope: m.slope };
}
