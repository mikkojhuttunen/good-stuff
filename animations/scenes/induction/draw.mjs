// The two pictures the clips share: the magnet in its coil, and the pair of graphs (flux above, voltage below).
import { r1, anchoredLabel } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { lineAt, dot, dotted } from '../../engine/board.mjs';
import { barMagnet, coil, fieldLines, galvanometer } from '../../engine/magnets.mjs';
import { COIL, MAG, LINES } from './setup.mjs';

// x, y: centre of the coil on the 1920 page; px: pixels per centimetre; m: a moment of a run.
export function rig(e, { x, y, px = 26, m, lines = true, meter = null, full = 80, box = [60, 960], shape = { l: COIL.l, turns: 8 }, peak = 0.066 }) {
  const { o, P, k } = e, X = x * k, Y = y * k, mx = X + m.z * 100 * px * k, c = coil(P, o, { x: X, y: Y, k, length: shape.l * 100 * px, radius: COIL.r * 100 * px, turns: shape.turns, e: 0.7 * px, lead: 34, gap: 5 * px, moved: m.q * 4e5, flow: Math.max(-1, Math.min(1, m.u / peak)) }), top = y - 7.4 * px, low = y + 7.4 * px;
  let out = lines ? fieldLines(P, o, { lines: LINES, k, op: 0.5, minLength: 130, tf: ([z, r]) => [mx + z * 100 * px * k, Y - r * 100 * px * k], keep: ([a, b]) => a > box[0] * k && a < box[1] * k && b > top * k && b < low * k }) : '';
  out += c.back + barMagnet(P, o, { x: mx, y: Y, k, length: MAG.L * 100 * px, width: MAG.a * 200 * px }) ;
  if (meter) {
    const [A, B] = c.ends, wire = (p, d) => '<path d="M' + r1(p[0]) + ' ' + r1(p[1]) + 'L' + r1(p[0]) + ' ' + r1((meter - 118) * k) + 'L' + r1(X + d * k) + ' ' + r1((meter - 118) * k) + 'L' + r1(X + d * k) + ' ' + r1((meter - 70) * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>';
    out += wire(A, -46) + wire(B, 46);
  }
  out += c.front + (meter ? galvanometer(P, o, { x: X, y: meter * k, k, value: (m.u * 1000) / full }) : '');
  return { svg: out, mx: mx / k };
}

// Flux in mWb and voltage in mV: the slope of the upper curve in mWb/s is the size of the voltage in mV.
const BOX = { x: 1110, w: 640 };
export function graphs(e, { end, u: U = 80, uTicks = 50 }) {
  const { o, P, k, T } = e, b = { x: BOX.x * k, w: BOX.w * k, xlim: [0, end], k }, sgn = v => (v < 0 ? '−' + -v : String(v));
  const f = plot(P, o, { ...b, y: 290 * k, h: 220 * k, ylim: [0, 115], ylabel: T.flux, ticks: { y: [[0, '0'], [50, '50'], [100, '100']] } }), v = plot(P, o, { ...b, y: 640 * k, h: 220 * k, ylim: [-U, U], xlabel: T.time, ylabel: T.volt, ticks: { x: Array.from({ length: Math.floor(end / 2) + 1 }, (_, i) => [2 * i, String(2 * i)]), y: [-uTicks, 0, uTicks].map(q => [q, sgn(q)]) } });
  e.add(f.axes, v.axes, dotted([v.tf([0, 0]), v.tf([end, 0])], P.ink, k, 2)); return { f, v };
}
export function traces(e, g, { R, t, color = [e.P.accent, e.P.main], extra = '', marks = true }) {
  const { P, k } = e, m = R.at(t), past = R.rows.filter(r => r.t < t), pts = f => [...past.map(r => [r.t, f(r)]), [Math.max(0, t), f(m)]];
  if (t > 0.03) e.add(curve(pts(r => r.flux * 1000), g.f.tf, color[0], 5, k, extra), curve(pts(r => r.u * 1000), g.v.tf, color[1], 5, k, extra));
  if (marks) e.add(dotted([g.f.tf([m.t, m.flux * 1000]), g.v.tf([m.t, m.u * 1000])], P.ink, k)); return m;
}
export const tangent = (e, g, m, end) => e.add(lineAt(g.f.tf, [m.t, m.flux * 1000], m.slope * 1000, { xlim: [Math.max(0, m.t - 0.75), Math.min(end, m.t + 0.75)], ylim: [0, 115], color: e.P.main, k: e.k, width: 5 }));
export const points = (e, g, m, c = [e.P.ink, e.P.extra]) => e.add(dot(g.f.tf([m.t, m.flux * 1000]), c[0], e.k), dot(g.v.tf([m.t, m.u * 1000]), c[1], e.k));

// A signed number with a real minus sign; zero without a sign.
export const signed = (e, x, n = 0, plus = true) => { const s = e.fmt(Math.abs(x), n); return Number(s.replace(',', '.')) === 0 ? '0' : (x < 0 ? '−' : plus ? '+' : '') + s; };
export function readout(e, m, x = 520) {
  const { o, P, k, T } = e, L = (px, y, s, z, c) => e.add(anchoredLabel(P, o, px * k, y * k, s, z, c, 'middle'));
  L(x - 220, 850, T.slope, 32, P.ink); L(x - 220, 915, signed(e, m.slope * 1000) + ' mWb/s', 48, P.main); L(x + 220, 850, T.voltage, 32, P.ink); L(x + 220, 915, signed(e, m.u * 1000) + ' mV', 48, e.dark(P.extra));
}
// The picture shows 8 turns of 300: said next to the meter.
export const turnsNote = (e, x = 640, y = 720) => e.T.drawn.forEach((s, i) => e.add(anchoredLabel(e.P, e.o, x * e.k, (y + 36 * i) * e.k, s, 28, e.P.ink)));
