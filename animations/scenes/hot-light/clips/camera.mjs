// A thermal camera: people glow too, and shiny things deceive it.
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { figure, mug, palette } from '../../../engine/radiator.mjs';
import { exchange, seen, wien, ZERO } from '../../../engine/physics/thermal.mjs';
import { SKIN, ROOM, AREA } from '../setup.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.6, 8.4, 12]; const q = exchange({ T: SKIN, Tw: ROOM, A: AREA }), dressed = exchange({ T: 27 + ZERO, Tw: ROOM, A: AREA }).net, CUP = 90 + ZERO, black = seen({ T: CUP, Tw: ROOM, e: 0.95 }) - ZERO, shiny = seen({ T: CUP, Tw: ROOM, e: 0.05 }) - ZERO, tint = c => palette((c - 18) / 72 * 1.0 + (c > 24 ? 0.32 : 0));

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, on = seg(s, 1, 1.6), cups = seg(s, 9.2, 9.6), arrow = (x, y, d, w, c, dash) => { const L = 170; add('<path d="M' + x * k + ' ' + y * k + 'h' + d * (L - 30) * k + '" stroke="' + c + '" stroke-width="' + w * k + '" fill="none"' + (dash ? ' stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"' : '') + '/><path d="M' + (x + d * L) * k + ' ' + y * k + 'l' + -d * 38 * k + ' ' + -(w / 2 + 14) * k + 'v' + (w + 28) * k + 'Z" fill="' + c + '"/>'); };
  add('<rect x="' + 150 * k + '" y="' + 260 * k + '" width="' + 840 * k + '" height="' + 640 * k + '" rx="' + 16 * k + '" fill="' + P.ink + '"/>'); faded(e, on, () => add('<rect x="' + 170 * k + '" y="' + 280 * k + '" width="' + 800 * k + '" height="' + 600 * k + '" fill="' + palette(0.08) + '"/>'));
  faded(e, on * (1 - cups), () => { figure(e, { x: 570, y: 865, h: 560 }); }); if (!on) say(e, 570, 610, '?', 120, P.ground); faded(e, seg(s, 3.8, 4.2) * (1 - cups), () => { arrow(720, 480, 1, 34, P.extra); arrow(420, 480, -1, 34, P.extra); }); faded(e, seg(s, 6.6, 7) * (1 - cups), () => { arrow(910, 640, -1, 28, '#8fc1e8', 1); arrow(230, 640, 1, 28, '#8fc1e8', 1); });
  faded(e, cups, () => { mug(e, { x: 380, y: 680, w: 170, h: 190, color: palette(0.93) }); mug(e, { x: 740, y: 680, w: 170, h: 190, color: palette(0.16) }); say(e, 390, 790, fmt(black, 0) + ' °C', 52, '#ffffff'); say(e, 750, 790, fmt(shiny, 0) + ' °C', 52, '#ffffff'); });
  const row = (y, u, a, b, c) => faded(e, u * (1 - cups), () => { say(e, 1100, y, a, 36, P.ink, 'start'); say(e, 1800, y, b, 48, c, 'end'); }); row(330, on, T.skin, '33 °C', P.ink); row(400, on, T.top2, fmt(wien(SKIN), 1) + ' µm', P.main); row(500, seg(s, 3.8, 4.2), T.out, fmt(q.out, 0) + ' W', dark(P.extra)); row(570, seg(s, 6.6, 7), T.back, '−' + fmt(q.in, 0) + ' W', P.accent); row(650, seg(s, 7.2, 7.6), T.net, fmt(q.net, 0) + ' W', P.main); row(740, seg(s, 7.4, 7.8), T.dressed, fmt(dressed, 0) + ' W', P.ink); faded(e, cups, () => { say(e, 1100, 480, T.both, 36, P.ink, 'start'); say(e, 1100, 560, T.dull, 36, P.ink, 'start'); say(e, 1100, 640, T.shine, 36, P.ink, 'start'); }); return { ...q, dressed, top: wien(SKIN), black, shiny };
}
