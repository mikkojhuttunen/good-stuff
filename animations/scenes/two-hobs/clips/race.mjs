// The same power, the same water. Which one boils first?
import { duel } from '../draw.mjs';
import { say } from '../../../engine/pair.mjs';
import { SAME, clock } from '../setup.mjs';

const SPEED = 45; export const spec = { dur: 10, t0: 0.5, slow: 1 };   // seconds shown in one second
export const keys = [0, 60 / SPEED, SAME.induction.tEnd / SPEED, SAME.plate.tEnd / SPEED, 8.8];

export function draw(e) {
  const { P, s, clamp } = e, t = clamp(s * SPEED, 0, 360), q = duel(e, { runs: SAME, watts: [2000, 2000], t, end: 7 }); say(e, 1470, 915, clock(t, { full: true }), 46, P.ink);
  return { t, plate: q[0].T, induction: q[1].T, lead: SAME.plate.tEnd - SAME.induction.tEnd };
}
