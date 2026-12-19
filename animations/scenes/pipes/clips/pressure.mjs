// Clip `pressure`: the same lowest resonance of an open and of a closed pipe, now with the pressure. Air dots show the motion; the tube is tinted red where the air
// is compressed and navy where it is thinned out. Below each pipe: the largest displacement (dashed navy) and the largest pressure change (red) along the pipe.
// Displacement ~ shape * cos(w t), pressure ~ pressureShape * sin(w t): a quarter period apart; nodes and antinodes swap.
// Physics: engine/physics/music.mjs (pipeShape, pipePressureShape). Drawing: plot (axes), surfaces (hatched closed end).
import { plot } from '../../../engine/plot.mjs';
import { surface } from '../../../engine/surfaces.mjs';
import { pipeShape, pipePressureShape, pipeFrequency } from '../../../engine/physics/music.mjs';
import { L, C, X0, X1, TUBE_H, AMP, W1 } from './tubes.mjs';

export const keys = [0.0, 0.59524, 1.19048, 1.78571];
export const spec = { dur: 14, t0: 0.6, slow: 0.4 };
const SEG = 60;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt } = e, th = Math.max(0, s), w = W1 * 1.4;
  [true, false].forEach((open, r) => {
    const yc = 385 + r * 350, tf = (u) => X0 + u * (X1 - X0), sh = (u) => pipeShape(open, 1, u), ps = (u) => pipePressureShape(open, 1, u);
    // pressure tint (red compressed, navy thinned out), behind the dots
    for (let i = 0; i < SEG; i++) {
      const u = (i + 0.5) / SEG, p = ps(u) * Math.sin(w * th), col = p >= 0 ? P.main : P.accent;
      add('<rect x="' + (tf(i / SEG) * k).toFixed(1) + '" y="' + ((yc - TUBE_H / 2) * k).toFixed(1) + '" width="' + (((X1 - X0) / SEG + 0.6) * k).toFixed(1) + '" height="' + (TUBE_H * k).toFixed(1) + '" fill="' + col + '" fill-opacity="' + (0.6 * Math.abs(p)).toFixed(2) + '"/>');
    }
    const wall = (y) => '<path d="M' + (X0 * k) + ' ' + (y * k) + ' H' + (X1 * k) + '" stroke="' + P.ink + '" stroke-opacity=".7" stroke-width="' + (4 * k) + '" stroke-linecap="round"/>';
    add(wall(yc - TUBE_H / 2), wall(yc + TUBE_H / 2));
    if (!open) add(surface(P, (X1 + 2) * k, (yc - TUBE_H / 2) * k, (X1 + 2) * k, (yc + TUBE_H / 2) * k, { k, side: -1, width: 6 }));
    for (let q = 0; q < 3; q++) for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = tf(u) + AMP * sh(u) * Math.cos(w * th), y = yc + (q - 1) * 34;
      add('<circle cx="' + (x * k).toFixed(1) + '" cy="' + (y * k).toFixed(1) + '" r="' + (5 * k).toFixed(1) + '" fill="' + P.ink + '" fill-opacity=".6"/>');
    }
    // the two envelopes below the pipe
    const pl = plot(P, o, { x: X0 * k, y: (yc + 90) * k, w: (X1 - X0) * k, h: 105 * k, xlim: [0, 1], ylim: [0, 1.15], k, ticks: null });
    add(pl.axes);
    const path = (f, col, dash) => '<path d="' + Array.from({ length: 101 }, (_, i) => { const u = i / 100, [x, y] = pl.tf([u, Math.abs(f(u))]); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }).join('') + '" fill="none" stroke="' + col + '" stroke-width="' + (5 * k) + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + 14 * k + ' ' + 10 * k + '"' : '') + '/>';
    add(path(sh, P.accent, true), path(ps, P.main, false));
    W(120, yc + 8, open ? T.openPipe : T.closedPipe, 30, P.ink);
    W(120, yc + 52, fmt(pipeFrequency({ L, c: C, open }, 1), 0) + ' Hz', 30, P.main);
  });
  W(X0 / 1, 245, T.compress, 28, P.main); W(X0 + 220, 245, T.rarefy, 28, P.accent);
  W(1100, 245, T.dispCurve, 28, P.accent); W(1100, 285, T.presCurve, 28, P.main);
  if (!Number.isInteger(e.o.key)) W(120, 997, T.swap, 30, P.ink);
  return {};
}
