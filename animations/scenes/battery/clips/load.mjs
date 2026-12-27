// The more current the cell gives, the lower the voltage at its poles: U = E - rI.
import { drawCircuit } from '../../../engine/circuit.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, broken, DASH } from '../../../engine/pair.mjs';
import { r1, eio, seg } from '../../../engine/core.mjs';
import { E, r, load } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.6, 6.8, 9.2]; const ON = [1, 3.2, 5.4];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, n = ON.filter(t => s >= t).length, L = load[n], I = load.slice(1).reduce((a, q, i) => a + (q.I - load[i].I) * eio(seg(s, ON[i], ON[i] + 0.5)), 0), U = E - r * I;
  let passed = 0; for (let i = 0; i < n; i++) passed += (Math.min(s, ON[i + 1] ?? 99) - ON[i]) * load[i + 1].I; const q = { B: passed, r: passed }; for (let i = 0; i < 3; i++) { let own = 0; for (let j = i; j < n; j++) own += ((Math.min(s, ON[j + 1] ?? 99) - ON[j]) * load[j + 1].I) / (j + 1); q['S' + i] = q['L' + i] = own; }
  add('<rect x="' + r1(140 * k) + '" y="' + r1(335 * k) + '" width="' + r1(190 * k) + '" height="' + r1(400 * k) + '" rx="' + r1(20 * k) + '" fill="' + (P.lens || P.accent) + '" fill-opacity=".3" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '" ' + DASH(k) + ' stroke-linecap="round"/>');
  add(drawCircuit(P, o, L.c, { at: [270 * k, 310 * k], unit: 112, k, sol: L.sol, q, marks: { scale: 15, idle: false } }).svg);
  say(e, 235, 288, T.cell, 30, P.ink); say(e, 160, 432, 'r', 38, dark(P.extra), 'start'); say(e, 160, 660, 'E', 38, P.main, 'start');
  say(e, 300, 850, T.poleU, 32, P.ink); say(e, 300, 915, fmt(U, 2) + ' V', 56, P.main); say(e, 700, 850, T.current0, 32, P.ink); say(e, 700, 915, fmt(I, 1) + ' A', 56, P.accent);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 11], ylim: [3, 3.8], xlabel: T.currentAx, ylabel: T.poleAx, k, ticks: { x: [0, 5, 10].map(v => [v, String(v)]), y: [3, 3.3, 3.7].map(v => [v, fmt(v, 1)]) } }), x = 10.6;
  add(g.axes, curve([[0, E], [x, E]], g.tf, P.extra, 4, k, DASH(k)), I > 0.05 ? curve([[0, E], [I, U]], g.tf, P.main, 5, k) : '', I > 0.05 ? dotted([g.tf([I, E]), g.tf([I, U])], P.ink, k) : '', dot(g.tf([I, U]), P.main, k)); say(e, 1735, 340, 'E', 34, dark(P.extra), 'end');
  broken(e, 1180, 742); say(e, 1735, 755, T.from3, 26, P.ink, 'end');
  say(e, 1470, 920, s < 8 ? 'U = E − rI' : 'r = ' + fmt(E - U, 1) + ' V / ' + fmt(I, 1) + ' A = ' + fmt(r, 2) + ' Ω', 48, P.main); return { I, U, lost: r * I * I, solved: L.I };
}
