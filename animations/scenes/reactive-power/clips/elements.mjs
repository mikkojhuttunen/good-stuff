// Resistor, coil, capacitor: the current in step, a quarter turn behind, a quarter turn ahead.
import { hand } from '../../../engine/grid.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { LAG, wave } from '../../../engine/physics/acpower.mjs';
import { KIND, CX, symbol, wavePath, turnAt } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.8, 7.2, 9.6]; const AT = [-1, 1.2, 3.6];

export function draw(e) {
  const { o, P, k, T, s, add } = e, a = turnAt(s), lag = KIND.map(n => LAG[n]);
  KIND.forEach((n, i) => faded(e, i ? seg(s, AT[i], AT[i] + 0.5) : 1, () => { const x = CX[i], y = 520, R = 115, m = wave(lag[i]); symbol(e, i, 315); add(path(P, Array.from({ length: 49 }, (_, j) => [x + R * Math.cos((j * Math.PI) / 24), y + R * Math.sin((j * Math.PI) / 24)]), { k, width: 3, op: 0.35 }), hand(P, { x, y, r: R, angle: a, k, color: P.accent, o, width: i ? 11 : 16 }), hand(P, { x, y, r: R * 0.7, angle: a - lag[i], k, color: P.main, o, width: 7 }));
    add(path(P, [[x - 240, 755], [x + 240, 755]], { k, width: 2.5, op: 0.5 }), wavePath(P, k, x, 755, 480, 80, m.u, { color: P.accent, width: 6 }), wavePath(P, k, x, 755, 480, 56, m.i, { color: P.main, width: 6, dash: '14 9' })); say(e, x, 885, T.when[i], 34, P.ink); }));
  say(e, 640, 945, T.uName, 30, P.accent); say(e, 1280, 945, T.iName, 30, P.main); return { lag: lag.map(v => (v * 180) / Math.PI) };
}
