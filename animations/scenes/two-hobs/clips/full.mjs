// Each at its own full power: the big difference in speed comes from the power. The bill hardly notices.
import { duel } from '../draw.mjs';
import { say } from '../../../engine/pair.mjs';
import { FULL, clock, kWh, PRICE } from '../setup.mjs';

const SPEED = 50; export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 1.6, FULL.induction.tEnd / SPEED, FULL.plate.tEnd / SPEED, 8.8];

export function draw(e) {
  const { P, T, s, fmt, clamp, dark } = e, t = clamp(s * SPEED, 0, 390), q = duel(e, { runs: FULL, watts: [1800, 3500], t, end: 7 }), E = [FULL.plate, FULL.induction].map(kWh); if (s < 8) say(e, 1470, 915, clock(t, { full: true }), 46, P.ink);
  if (s >= 8) { [290, 740].forEach((x, i) => say(e, x, 925, fmt(E[i], 2) + ' kWh', 38, dark(P.extra))); say(e, 1470, 910, T.price + ' ' + fmt(100 * E[0] * PRICE, 1) + ' ' + T.and + ' ' + fmt(100 * E[1] * PRICE, 1) + ' ' + T.cents, 34, dark(P.extra)); say(e, 1470, 952, T.priceNote, 26, P.ink); } return { t, plate: q[0].T, induction: q[1].T, kWh: E, cents: E.map(v => 100 * v * PRICE) };
}
