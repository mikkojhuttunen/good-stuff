// Shared drawing for the pipe clips: three tubes with the standing air displacement of three resonances.
// Dots are air: each dot sits at rest position x and moves by A * shape(x) * cos(w t). Dashed curves show the largest displacement (the envelope).
// Physics: engine/physics/music.mjs (pipeShape, pipeFrequency, pipeHarmonic). Drawing: surfaces (hatched closed end), vectors (guides).
import { pipeShape, pipeFrequency, pipeHarmonic } from '../../../engine/physics/music.mjs';
import { surface } from '../../../engine/surfaces.mjs';

export const L = 0.5, C = 343, X0 = 560, X1 = 1560, TUBE_H = 120, AMP = 34, W1 = 2 * Math.PI * 0.3;   // picture w1: slow, the higher ones move proportionally faster

export function drawTubes(e, open) {
  const { P, k, T, s, add, W, fmt } = e, th = Math.max(0, s);
  for (let m = 1; m <= 3; m++) {
    const n = pipeHarmonic(open, m), yc = 340 + (m - 1) * 230, f = pipeFrequency({ L, c: C, open }, m), shape = (u) => pipeShape(open, m, u), tf = (u) => X0 + u * (X1 - X0);
    // the tube: two walls (the sides) and the ends
    const wall = (y) => '<path d="M' + (X0 * k) + ' ' + (y * k) + ' H' + (X1 * k) + '" stroke="' + P.ink + '" stroke-opacity=".7" stroke-width="' + (4 * k) + '" stroke-linecap="round"/>';
    add(wall(yc - TUBE_H / 2), wall(yc + TUBE_H / 2));
    if (!open) add(surface(P, (X1 + 2) * k, (yc - TUBE_H / 2) * k, (X1 + 2) * k, (yc + TUBE_H / 2) * k, { k, side: -1, width: 6 }));
    // air dots: 2 rows x 41 columns; displacement along the tube (x only)
    for (let r = 0; r < 3; r++) for (let i = 0; i <= 40; i++) {
      const u = i / 40, dx = AMP * shape(u) * Math.cos(n * W1 * th), x = tf(u) + dx, y = yc + (r - 1) * 34, loud = Math.abs(shape(u));
      add('<circle cx="' + (x * k).toFixed(1) + '" cy="' + (y * k).toFixed(1) + '" r="' + (5.5 * k).toFixed(1) + '" fill="' + P.accent + '" fill-opacity="' + (0.35 + 0.5 * loud).toFixed(2) + '"/>');
    }
    // amplitude envelope marks: the largest displacement above the tube
    const top = yc - TUBE_H / 2 - 14, pts = Array.from({ length: 101 }, (_, i) => { const u = i / 100; return [(tf(u)) * k, (top - 26 * Math.abs(shape(u))) * k]; });
    add('<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + '" fill="none" stroke="' + P.main + '" stroke-opacity=".55" stroke-width="' + (3 * k) + '" stroke-dasharray="' + (2 * k) + ' ' + (7 * k) + '" stroke-linecap="round"/>');
    W(120, yc + 12, T.mode(n, fmt(f, 0)), 32, P.main);
  }
  W(X0, 905, T.openEnd, 28, P.ink); W(X1 - 140, 905, open ? T.openEnd : T.closedEnd, 28, P.ink);
  W(120, 955, T.note, 28, P.ink); W(960, 955, T.dots, 28, P.ink);
}
