// One photon gives all its energy to one electron. A part goes to getting out, the rest is motion.
import { step } from '../../../engine/photocell.mjs';
import { electron, photon, colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { seg, eo } from '../../../engine/core.mjs';
import { W, RED, GREEN, VIOLET, left } from '../setup.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0.3, 3, 5.8, 8.8, 11.6]; const SHOT = [[1.2, RED, 210], [4, GREEN, 300], [6.8, VIOLET, 390]], UNIT = 125;   // px per eV

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, q = step(P, { x: 150, y0: 580, k, unit: UNIT, W, w: 320, out: 520, depth: 62 }); add(q.svg); say(e, 310, 908, T.inside, 27, P.accent); say(e, 740, 626, T.free, 30, P.ink);
  add(vector(515 * k, q.at(-W) * k, 515 * k, q.at(0) * k, { color: P.ink, k, width: 5, o, both: true })); say(e, 540, 720, 'W = ' + fmt(W, 2) + ' eV', 38, P.ink, 'start'); say(e, 540, 765, T.work, 30, P.ink, 'start');
  for (const [t0, nm, x] of SHOT) { const E = left(nm) + W, c = dark(colourOf(P, nm)), Y = q.at(-W) - 18, up = eo(seg(s, t0 + 0.9, t0 + 1.4)), out = E > W, up1 = E * UNIT; if (s < t0) { add(electron(P, { x, y: Y, k })); continue; } if (s < t0 + 0.9) add(photon(P, { x: x - 30 - 300 * (0.9 - (s - t0)), y: Y - 110, k, nm, length: 110, amp: 20, op: Math.round(10 * Math.min(1, (s - t0) * 4)) / 10 }));
    if (up > 0.03) add(path(P, [[x, Y], [x, Y - up1 * up]], { k, width: 9, color: c })); const back = out ? 0 : eo(seg(s, t0 + 1.9, t0 + 2.5)), go = out ? Math.max(0, s - t0 - 1.4) * 330 * Math.sqrt(Math.max(0.05, E - W)) : 0, xe = x + go; if (xe < 990) add(electron(P, { x: xe, y: Y - up1 * (up - back), k, op: Math.round(10 * Math.min(1, (990 - xe) / 80)) / 10 })); }
  const X = 1130, row = (i, y, t) => { const nm = SHOT[i][1], c = dark(colourOf(P, nm)), E = left(nm); faded(e, seg(s, t, t + 0.5), () => { say(e, X, y, nm + ' nm', 36, c, 'start'); say(e, 1810, y, fmt(E + W, 2) + ' − ' + fmt(W, 2) + (E > 0 ? ' = ' + fmt(E, 2) + ' eV' : ' < 0'), 40, c, 'end'); }); }; say(e, X, 370, T.cols[0], 30, P.ink, 'start'); say(e, 1810, 370, T.cols[1], 30, P.ink, 'end'); row(0, 450, 2.4); row(1, 530, 5.2); row(2, 610, 8);
  faded(e, seg(s, 10, 10.6), () => { say(e, 1470, 745, 'Eₖ = h f − W', 60, P.main); say(e, 1470, 800, T.law, 30, P.ink); }); return { E: SHOT.map(v => left(v[1])) };
}
