// One turn and 300 turns in the same place: the same curve, 300 times higher. At the end the long coil of the other clips is added.
import { anchoredLabel, seg, r1 } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { run, ONE, FLAT } from '../setup.mjs';
import { rig } from '../draw.mjs';

export const spec = { dur: 9.5, t0: 0.5, slow: 1 };
const A = run('slow', ONE), B = run('slow', FLAT), C = run('slow'), END = 6;
export const keys = [0, A.rise.t, END, 7, 8.4];

export function draw(e) {
  const { o, P, k, T, s, add, W } = e, t = e.clamp(s, 0, END), L = (x, y, str, z, c, a = 'middle') => add(anchoredLabel(P, o, x * k, y * k, str, z, c, a)), factor = seg(s, 6.1, 6.6), long = seg(s, 7.4, 8), minus = v => String(v).replace('-', '−').replace('.', o.lang === 'fi' ? ',' : '.');
  const rows = [[A, 370, 0.4, 0.3, { l: 0.004, turns: 1 }, T.one, 2, P.accent], [B, 760, 120, 90, { l: 0.016, turns: 5 }, T.many, 0, P.main]], out = {};
  rows.forEach(([R, y, U, tick, shape, name, digits, color], i) => {
    const m = R.at(t), g = plot(P, o, { x: 1110 * k, y: (i ? 640 : 290) * k, w: 640 * k, h: 220 * k, xlim: [0, END], ylim: [-U, U], ylabel: T.volt, xlabel: i ? T.time : '', k, ticks: { x: [0, 2, 4, 6].map(q => [q, i ? String(q) : '']), y: [-tick, 0, tick].map(q => [q, minus(q)]) } });
    add(rig(e, { x: 520, y, m, lines: false, shape, peak: -R.rise.u }).svg); W(120, y - 110, name, 42, color); if (i) W(120, y + 165, T.manyDrawn, 28, P.ink);
    L(520, y + (i ? 165 : 172), T.peak + ' ' + (t >= R.rise.t ? e.fmt(-R.rise.u * 1000, digits) + ' mV' : '…'), 36, color);
    add(g.axes, dotted([g.tf([0, 0]), g.tf([END, 0])], P.ink, k, 2));
    if (i && long > 0) add('<g opacity="' + r1(long * 10) / 10 + '">' + curve(C.rows.map(r => [r.t, r.u * 1000]), g.tf, P.extra, 5, k, 'stroke-dasharray="' + 2 * k + ' ' + 13 * k + '"') + '</g>');
    if (t > 0.03) add(curve([...R.rows.filter(r => r.t < t).map(r => [r.t, r.u * 1000]), [t, m.u * 1000]], g.tf, color, 5, k)); add(dot(g.tf([t, m.u * 1000]), color, k)); out[i] = -R.rise.u * 1000;
  });
  if (factor > 0) add('<g opacity="' + r1(factor * 10) / 10 + '">' + anchoredLabel(P, o, 1690 * k, 580 * k, '× 300', 60, P.main, 'middle') + '</g>');
  if (long > 0) add('<g opacity="' + r1(long * 10) / 10 + '">' + anchoredLabel(P, o, 1500 * k, 632 * k, T.long + ' ' + e.fmt(-C.rise.u * 1000, 0) + ' mV', 32, e.dark(P.extra), 'start') + '</g>');
  return { one: out[0], many: out[1], long: -C.rise.u * 1000 };
}
