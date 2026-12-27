// Two equal magnets, one twice as fast: twice the voltage in half the time, and the same area under the pulse.
import { run, middle, V } from '../setup.mjs';
import { integral } from '../../../engine/physics/calculus.mjs';
import { seg, anchoredLabel, poly } from '../../../engine/core.mjs';
import { rig, graphs, traces, points } from '../draw.mjs';

export const spec = { dur: 8.5, t0: 0.5, slow: 1 };
const A = run('slow'), B = run('fast'), END = 6;
export const keys = [0, B.rise.t, A.rise.t, END, 7.3];
// Area of the first pulse in mV s: the change of the flux from the start to the middle, in mWb.
const pulse = (R, v) => integral(t => R.at(t).slope * 1000, 0, middle(v), 200), AREA = [pulse(A, V), pulse(B, 2 * V)];
// The area between the axis and the first pulse: plain for the slow magnet, hatched for the fast one.
function shade(e, tf, R, v, color, hatch) {
  const b = middle(v), ts = Array.from({ length: 121 }, (_, i) => (b * i) / 120), p = t => tf([t, R.at(t).u * 1000]); let out = '<path d="' + poly([tf([0, 0]), ...ts.map(p), tf([b, 0])]) + 'Z" fill="' + color + '" fill-opacity="' + (hatch ? 0.12 : 0.28) + '"/>';
  if (hatch) for (let i = 4; i < 120; i += 5) out += '<path d="' + poly([tf([ts[i], 0]), p(ts[i])]) + '" stroke="' + color + '" stroke-width="' + 2.5 * e.k + '"/>'; return out;
}

export function draw(e) {
  const { o, P, k, T, s, add, W } = e, t = e.clamp(s, 0, END), g = graphs(e, { end: END, u: 160, uTicks: 100 }), show = seg(s, 6.2, 7), dash = 'stroke-dasharray="' + 2 * k + ' ' + 13 * k + '"', L = (x, y, str, z, c, a = 'middle') => add(anchoredLabel(P, o, x * k, y * k, str, z, c, a));
  if (show > 0) add('<g opacity="' + Math.round(show * 100) / 100 + '">' + shade(e, g.v.tf, A, V, P.accent, false) + shade(e, g.v.tf, B, 2 * V, P.main, true) + '</g>');
  const a = traces(e, g, { R: A, t, color: [P.accent, P.accent], marks: false }), b = traces(e, g, { R: B, t, color: [P.main, P.main], marks: false, extra: dash });
  points(e, g, a, [P.accent, P.accent]); points(e, g, b, [P.main, P.main]);
  [[a, 370, V, A, P.accent, 0], [b, 760, 2 * V, B, P.main, 1]].forEach(([m, y, v, R, c, i]) => {
    add(rig(e, { x: 520, y, m, lines: false }).svg); W(120, y - 110, e.fmt(v * 100, 0) + ' cm/s', 42, c);
    L(520, y + 165, show > 0 ? T.area + ' ' + e.fmt(AREA[i], 0) + ' mV s' : T.peak + ' ' + (t >= R.rise.t ? e.fmt(-R.rise.u * 1000, 0) + ' mV' : '…'), 36, c);
  });
  return { slow: -A.rise.u, fast: -B.rise.u, area: AREA };
}
