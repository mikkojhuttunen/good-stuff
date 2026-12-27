// The same four cells in a row, side by side and both. Then 3500 cells: a car.
import { can } from '../../../engine/cells.mjs';
import { say } from '../../../engine/pair.mjs';
import { r1, eio, seg } from '../../../engine/core.mjs';
import { packOf } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.3, 4.6, 6.8, 9.2]; const FORMS = [[1, 1], [4, 1], [1, 4], [2, 2]], AT = [0.8, 3, 5.2], CAR = [100, 35], CX = 510, CY = 540, LX = 182, LY = 120;
const spot = ([n, m], i) => (n * m === 1 ? [CX, CY] : [CX + ((i % n) - (n - 1) / 2) * LX, CY + (Math.floor(i / n) - (m - 1) / 2) * LY]);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, j = AT.filter(t => s >= t + 0.5).length, pos = i => { let p = spot(FORMS[0], i); AT.forEach((t, a) => { const u = eio(seg(s, t, t + 1)), q = spot(FORMS[a + 1], i); p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }); return p; }, big = seg(s, 7.4, 8), n = big > 0.5 ? CAR : FORMS[j], v = packOf(...n);
  if (big < 1) { add('<g opacity="' + r1((1 - big) * 10) / 10 + '">'); if (s > AT[0] + 1) wires(e, FORMS[j]); for (let i = 3; i >= 0; i--) if (i === 0 || s > AT[0]) { const [x, y] = pos(i); add(can(P, o, { x: x * k, y: y * k, k: 0.9 * k, length: 190, r: 46, level: 1 })); } add('</g>'); }
  if (big > 0) { let d = ''; const w = 7.4, h = 13; for (let a = 0; a < CAR[0]; a++) for (let b = 0; b < CAR[1]; b++) d += 'M' + r1((CX - 370 + a * w) * k) + ' ' + r1((CY - 228 + b * h) * k) + 'h' + r1(5.4 * k) + 'v' + r1(8.5 * k) + 'h' + r1(-5.4 * k) + 'Z'; add('<path d="' + d + '" fill="' + P.accent + '" fill-opacity="' + r1(big * 7) / 10 + '"/>'); }
  say(e, CX, 845, big > 0.5 ? T.carPack : T.forms[j], 36, P.ink); const X = 1200, row = (y, name, val, col) => { say(e, X, y, name, 32, P.ink, 'start'); say(e, X, y + 66, val, 58, col, 'start'); };
  row(340, T.voltage, (big > 0.5 ? fmt(v.U, 0) : fmt(v.U, 1)) + ' V', P.main); row(530, T.capacity, fmt(v.capacity, 0) + ' Ah', P.accent); row(720, T.energy, v.energy > 1000 ? fmt(v.energy / 1000, 0) + ' kWh' : fmt(v.energy, v.energy < 50 ? 1 : 0) + ' Wh', dark(P.extra));
  return { ...v, big };
}
// Plus ends joined with a red line, minus ends with a blue one; cells in a row touch.
function wires({ add, P, k }, [n, m]) {
  if (m === 1) return; const xl = CX - (n * LX) / 2 - 26, xr = CX + (n * LX) / 2 + 30, ys = Array.from({ length: m }, (_, i) => CY + (i - (m - 1) / 2) * LY), bus = (x, to, col) => add('<path d="M' + r1(x * k) + ' ' + r1(ys[0] * k) + 'V' + r1(ys.at(-1) * k) + ys.map(y => 'M' + r1(x * k) + ' ' + r1(y * k) + 'H' + r1(to * k)).join('') + '" fill="none" stroke="' + col + '" stroke-width="' + r1(6 * k) + '" stroke-linecap="round"/>');
  bus(xl, xl + 40, P.accent); bus(xr, xr - 40, P.main);
}
