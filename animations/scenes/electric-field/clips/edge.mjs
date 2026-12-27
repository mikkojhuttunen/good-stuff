// The plates are pulled apart. U/d stays the average of the field, but the field is no longer the same at every point.
import { plate } from '../../../engine/charges.mjs';
import { fieldLines } from '../../../engine/magnets.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { follow } from '../../../engine/physics/electrostatics.mjs';
import { say, DASH } from '../../../engine/pair.mjs';
import { gapStrips, evenness, WIDE, CM } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.4, 8, 9.8];
const memo = new Map();
function linesAt(d) { const key = Math.round(d * 20) / 20; if (!memo.has(key)) { const S = gapStrips(key), out = []; for (let i = 0; i < 11; i++) { const x = (-WIDE / 2) + (WIDE * (i + 0.5)) / 11; out.push(follow(S.field, [x * CM, (key / 2 - 0.04) * CM], { step: Math.min(0.15, key / 12) * CM, max: 260, stop: ([, b]) => b <= (-key / 2) * CM + 0.7 * Math.min(0.15, key / 12) * CM }).map(p => p.map(v => v / CM))); out.at(-1).push([out.at(-1).at(-1)[0], -key / 2]); } memo.set(key, out); } return memo.get(key); }

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, d = 1 + 2 * eio(seg(s, 0.8, 2.4)) + 3 * eio(seg(s, 3.4, 5.2)) + 4 * eio(seg(s, 6, 7.8)), X = 450, Y = 580, PX = 40, tf = ([x, y]) => [(X + x * PX) * k, (Y - y * PX) * k], mid = evenness(d, 0.5), side = evenness(d, 0);
  add(fieldLines(P, o, { lines: linesAt(d), tf, k, op: 0.75, mark: 0.5 }), plate(P, o, { x: X * k, y: (Y - (d / 2) * PX - 13) * k, k, length: WIDE * PX, vertical: false, sign: 1 }), plate(P, o, { x: X * k, y: (Y + (d / 2) * PX + 13) * k, k, length: WIDE * PX, vertical: false, sign: -1 }));
  add(dotted([tf([8.2, d / 2]), tf([8.2, -d / 2])], P.ink, k)); say(e, X + 8.2 * PX + 16, Y + 10, fmt(d, 1) + ' cm', 34, P.ink, 'start'); say(e, X, 890, T.plateWidth, 30, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 290 * k, w: 580 * k, h: 440 * k, xlim: [0, 1.04], ylim: [0, 1.35], xlabel: T.acrossAx, ylabel: T.shareAx, k, ticks: { x: [[0, T.plusPlate], [0.5, T.midGap], [1, T.minusPlate]], y: [[0, '0'], [0.5, '50 %'], [1, '100 %']] } });
  add(g.axes, curve([[0, 1], [1, 1]], g.tf, P.extra, 4, k, DASH(k)), curve(Array.from({ length: 61 }, (_, i) => i / 60).map(u => [u, evenness(d, u)]), g.tf, P.main, 6, k), dot(g.tf([0, side]), P.main, k), dot(g.tf([0.5, mid]), P.main, k)); say(e, 1750, 290 + 440 * (1 - 0.86 / 1.35), 'U/d', 30, dark(P.extra), 'end');
  say(e, 1130, 905, T.nearPlate + ' ' + fmt(100 * side, 0) + ' %', 40, P.main, 'start'); say(e, 1500, 905, T.middle + ' ' + fmt(100 * mid, 0) + ' %', 40, P.main, 'start');
  return { d, mid, side };
}
