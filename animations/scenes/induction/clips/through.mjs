// The magnet goes through the coil at a steady speed: the voltage follows the slope of the flux, not its size.
import { anchoredLabel, seg } from '../../../engine/core.mjs';
import { run } from '../setup.mjs';
import { rig, graphs, traces, tangent, points, readout, turnsNote } from '../draw.mjs';

export const spec = { dur: 8.5, t0: 0.5, slow: 1 };
const R = run('slow'), END = 6;
export const keys = [0, R.rise.t, R.top.t, R.fall.t, 7.2];

export function draw(e) {
  const t = e.clamp(e.s, 0, END), g = graphs(e, { end: END }), m = traces(e, g, { R, t }), last = seg(e.s, 6.2, 6.8);
  if (e.s < 6.2) tangent(e, g, m, END); points(e, g, m); e.add(rig(e, { x: 520, y: 430, m, meter: 730 }).svg); turnsNote(e);
  if (last === 0) readout(e, m); else e.add('<g opacity="' + Math.round(last * 100) / 100 + '">' + anchoredLabel(e.P, e.o, 520 * e.k, 905 * e.k, 'u = −N ΔΦ/Δt', 68, e.P.main, 'middle') + '</g>');
  return { flux: m.flux, u: m.u, slope: m.slope };
}
