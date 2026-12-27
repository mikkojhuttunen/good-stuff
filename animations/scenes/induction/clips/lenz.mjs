// Lenz's law: the current turns the coil into a magnet that opposes the motion, both on the way in and on the way out.
import { r1, anchoredLabel, seg } from '../../../engine/core.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { run } from '../setup.mjs';
import { rig, signed } from '../draw.mjs';

export const spec = { dur: 9, t0: 0.5, slow: 1 };
const R = run('slow'), END = 6;
export const keys = [0, R.rise.t, R.top.t, R.fall.t, 7.6];

// Coil, magnet, poles of the coil, and the arrows for speed (blue, thin, above) and force (orange, thick, below).
function moment(e, { cx, cy, px, m, meter = null, note = true }) {
  const { o, P, k, T } = e, q = px / 36, r = rig(e, { x: cx, y: cy, px, m, meter, lines: false }), out = [r.svg], L = (x, y, str, z, c, a = 'middle') => out.push(anchoredLabel(P, o, x * k, y * k, str, z, c, a));
  // A current against the right-hand sense (u < 0) puts the north pole at the left end.
  const size = Math.min(1, Math.abs(m.u) / Math.abs(R.rise.u)), left = m.u < 0 ? 'N' : 'S', right = m.u < 0 ? 'S' : 'N', col = p => (p === 'N' ? P.main : P.accent);
  if (size > 0.1) { out.push('<g opacity="' + r1(size) + '">'); [[-1, left], [1, right]].forEach(([d, p]) => L(cx + d * 215 * q, cy - 140 * q, p, 84 * q, col(p))); if (note) L(cx, cy - 165 * q, T.coilIs, 34, P.ink); out.push('</g>'); }
  // The arrows sit at the half of the magnet that is outside the coil.
  const x = r.mx + 170 * q * Math.max(-1, Math.min(1, m.z / 0.06)), top = cy - 66 * q, low = cy + 72 * q, F = 130 * size * size; if (Math.abs(m.v) > 1e-3) out.push(vector((x - 60 * q) * k, top * k, (x + 60 * q) * k, top * k, { color: P.accent, k, width: 6, o }));
  if (F > 8 && Math.abs(m.v) > 1e-3) out.push(vector((x + (F / 2) * q) * k, low * k, (x - (F / 2) * q) * k, low * k, { color: P.extra, k, width: 9, o }));
  return { svg: out.join(''), F, left: size > 0.1 ? left : null };
}

export function draw(e) {
  const { o, P, k, T, s, add } = e, t = e.clamp(s, 0, END), m = R.at(t), last = seg(s, 6.3, 6.9), L = (x, y, str, z, c, a = 'middle') => add(anchoredLabel(P, o, x * k, y * k, str, z, c, a));
  if (last > 0) {
    add('<g opacity="' + r1(last * 10) / 10 + '">');
    [[R.rise.t, 520, T.into], [R.fall.t, 1400, T.out]].forEach(([u, x, name]) => { L(x, 320, name, 44, P.ink); add(moment(e, { cx: x, cy: 580, px: 32, m: R.at(u), note: false }).svg); });
    L(520, 860, T.pushes, 36, e.dark(P.extra)); L(1400, 860, T.pulls, 36, e.dark(P.extra)); add('</g>'); return { u: 0, F: 0, left: null, both: [R.at(R.rise.t).F, R.at(R.fall.t).F] };
  }
  const c = moment(e, { cx: 960, cy: 480, px: 36, m, meter: 830 }); add(c.svg);
  L(300, 800, T.move, 32, P.accent); L(300, 860, e.fmt(m.v * 100, 0) + ' cm/s' + (m.v > 1e-3 ? ' →' : ''), 44, P.accent); L(1620, 800, T.force, 32, e.dark(P.extra)); L(1620, 860, (c.F > 8 ? '← ' : '') + e.fmt(Math.abs(m.F) * 1000, 1) + ' mN', 44, e.dark(P.extra)); if (Math.abs(m.F) > 7e-4) L(1620, 910, T.weight, 28, P.ink);
  L(1130, 850, signed(e, m.i * 1000, 1) + ' mA', 40, P.ink, 'start');
  return { u: m.u, F: m.F, left: c.left };
}
