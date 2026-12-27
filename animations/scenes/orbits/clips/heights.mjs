// Three satellites to scale: the higher the slower. One of them keeps up with the Earth.
import { earth, body, path } from '../../../engine/orbits.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { EARTH, SATS } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 1.6, 3.6, 6, 9]; const RATE = 2.4, SC = 278 / SATS[2].r;   // hours shown in one second

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, C = [500, 575], h = Math.max(0, s) * RATE, col = [P.main, dark(P.extra), P.accent], spin = (2 * Math.PI * h) / (EARTH.day / 3600), show = [seg(s, 0.6, 1.1), seg(s, 2.6, 3.1), seg(s, 4.6, 5.1)];
  faded(e, seg(s, 5.4, 6), () => add(path(P, [C, [C[0] + SATS[2].r * SC * Math.cos(spin), C[1] - SATS[2].r * SC * Math.sin(spin)]], { k, color: P.ink, width: 3, dash: '4 12' }))); add(earth(P, { x: C[0], y: C[1], r: EARTH.r * SC, k, turn: spin }));
  if (s < 4.6) SATS.forEach((q, i) => { if (show[i] < 1) { const r = q.r * SC; faded(e, 0.45 * (1 - show[i]), () => { add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + r * Math.cos(j * Math.PI / 36), C[1] + r * Math.sin(j * Math.PI / 36)]), { k, width: 2.5, dash: '4 12' })); say(e, C[0] + r + 22, C[1] + 10, '?', 34, P.ink); }); } });
  say(e, 130, 925, T.fromNorth, 28, P.ink, 'start');
  SATS.forEach((q, i) => faded(e, show[i], () => { const r = q.r * SC, g = (2 * Math.PI * h) / q.T, y = 430 + 130 * i; add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + r * Math.cos(j * Math.PI / 36), C[1] + r * Math.sin(j * Math.PI / 36)]), { k, color: col[i], width: 3, dash: i === 1 ? '14 9' : '', op: 0.8 }), body(P, { x: C[0] + r * Math.cos(g), y: C[1] - r * Math.sin(g), r: 12, k, color: col[i] })); say(e, 1080, y - 34, T.sats[i], 32, col[i], 'start'); say(e, 1300, y + 14, fmt(Math.round(q.h / 1e5) * 100, 0).replace(/(\d)(\d{3})$/, '$1 $2') + ' km', 40, P.ink, 'end'); say(e, 1530, y + 14, fmt(q.v, 1) + ' km/s', 40, P.ink, 'end'); say(e, 1770, y + 14, q.T < 2 ? fmt(q.T * 60, 0) + ' min' : fmt(q.T, 0) + ' h', 40, P.ink, 'end'); }));
  say(e, 1300, 330, T.height, 30, P.ink, 'end'); say(e, 1530, 330, T.speed, 30, P.ink, 'end'); say(e, 1770, 330, T.period, 30, P.ink, 'end'); return { sats: SATS };
}
