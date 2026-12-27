// Why not every pot: the current flows only in a thin layer, and its resistance decides the heat.
import { r1, eio, seg } from '../../../engine/core.mjs';
import { pot } from '../../../engine/kitchen.mjs';
import { barMagnet } from '../../../engine/magnets.mjs';
import { say } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { STEEL, ALU, F, depth, sheet } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.2, 7.6, 9.6]; const X = 150, Y = 380, W = 560, MM = 76, THICK = 5;

// The test at home: a magnet holds on to a steel bottom and drops off an aluminium one.
function magnets(e) {
  const { P, o, k, T, s, add } = e, fall = 175 * eio(seg(s, 8.7, 9.4));
  [[T.steel, 290, 0], [T.alu, 700, fall]].forEach(([name, x, dy]) => { say(e, x, 330, name, 36, P.ink); add(pot(P, o, { x: x * k, y: 570 * k, k, w: 230, level: 0, T: 20 }), barMagnet(P, o, { x: x * k, y: (597 + dy) * k, k, length: 130, width: 50 })); });
  add('<path d="M' + r1(130 * k) + ' ' + r1(800 * k) + 'H' + r1(860 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'); say(e, 290, 860, T.holds, 34, P.ink); say(e, 700, 860, T.drops, 34, P.ink);
}

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, alu = s > 3.4, lf = Math.log(50) + (Math.log(F) - Math.log(50)) * eio(seg(s, 0.8, 2.6)), f = Math.exp(lf), M = alu ? ALU : STEEL, d = depth(M, f), n = 95;
  if (s < 8.6) {
  add('<rect x="' + r1(X * k) + '" y="' + r1(Y * k) + '" width="' + r1(W * k) + '" height="' + r1(THICK * MM * k) + '" fill="' + mix(P.ink, P.ground, alu ? 0.12 : 0.28) + '"/>'); let svg = ''; for (let i = 0; i < n; i++) { const z = ((i + 0.5) * THICK) / n; const op = Math.exp(-z / d); if (op > 0.01) svg += '<rect x="' + r1(X * k) + '" y="' + r1((Y + (THICK - z - THICK / n / 2) * MM) * k) + '" width="' + r1(W * k) + '" height="' + r1(((THICK / n) * MM + 0.6) * k) + '" fill="' + P.main + '" fill-opacity="' + Math.round(op * 100) / 100 + '"/>'; }
  add(svg, '<rect x="' + r1(X * k) + '" y="' + r1(Y * k) + '" width="' + r1(W * k) + '" height="' + r1(THICK * MM * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'); say(e, X + W / 2, Y - 30, T.base + ' ' + (alu ? T.alu : T.steel) + ', 5 mm', 34, P.ink); say(e, X + W / 2, Y + THICK * MM + 48, T.coilSide, 28, P.ink);
  say(e, X + W + 30, Y + 60, T.layer, 32, P.main, 'start'); say(e, X + W + 30, Y + 120, fmt(d, d < 1 ? 2 : 1) + ' mm', 52, P.main, 'start'); say(e, X + W / 2, 900, f < 999 ? fmt(f, 0) + ' Hz' : fmt(f / 1000, 0) + ' kHz', 56, P.accent);
  } else magnets(e);
  if (s > 2.6) { const RX = 1190, U = 150, a = sheet(STEEL), b = sheet(ALU); say(e, RX, 330, T.resist, 34, P.ink, 'start'); [[a, T.steel, 440], [b, T.alu, 590]].forEach(([v, name, y], i) => { if (i && !alu) return; say(e, RX, y - 16, name, 34, P.ink, 'start'); add('<rect x="' + r1(RX * k) + '" y="' + r1(y * k) + '" width="' + r1(Math.max(3, v * U) * k) + '" height="' + r1(50 * k) + '" fill="' + P.extra + '" fill-opacity=".7" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'); say(e, RX + Math.max(3, v * U) + 16, y + 38, fmt(v, i ? 2 : 1) + ' mΩ', 38, dark(P.extra), 'start'); }); if (s > 6) say(e, RX, 760, 'P = R I²', 52, P.main, 'start'); if (s > 6) say(e, RX, 830, T.times.replace('#', fmt(a / b, 0)), 36, P.ink, 'start'); }
  return { f, d, alu, ratio: sheet(STEEL) / sheet(ALU) };
}
