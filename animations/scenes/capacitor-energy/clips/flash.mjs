// A camera flash: the same energy goes in slowly and comes out in a thousandth of a second.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { path } from '../../../engine/orbits.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { burst } from '../../../engine/nuclei.mjs';
import { seg } from '../../../engine/core.mjs';
import { FLASH, energy } from '../../../engine/physics/capenergy.mjs';
import { bar } from '../draw.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.5, 5.2, 6.3, 9.8]; const GO = 6;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, E = energy(FLASH.C, FLASH.U), t = Math.max(0, Math.min(FLASH.charge, s)), lit = seg(s, GO, GO + 0.08) * (1 - seg(s, GO + 0.7, GO + 1.3)), out = s >= GO, now = out ? 0 : (E * t) / FLASH.charge, H = 360;
  add(bar(e, 330, 400, 120, H, P.ground, 1), bar(e, 330, 400 + H * (1 - now / E), 120, (H * now) / E, P.lens || P.accent, 1), bar(e, 100, 530, 100, 100, mix(P.ink, P.ground, 0.2), 1)); say(e, 150, 595, '+ −', 42, P.ink); say(e, 150, 680, T.cell, 30, P.ink); say(e, 390, 805, T.store, 32, P.ink); say(e, 390, 860, fmt(now, 1) + ' J', 48, P.main); add(path(P, [[200, 580], [330, 580]], { k, width: 4 }), path(P, [[450, 580], [650, 580]], { k, width: 7 })); if (s > 0 && s < FLASH.charge) { add(vector(206 * k, 548 * k, 322 * k, 548 * k, { color: P.accent, k, width: 4, o })); say(e, 264, 525, '1 W', 32, P.accent); } if (lit > 0) { add(vector(458 * k, 530 * k, 580 * k, 530 * k, { color: P.main, k, width: 14, o })); say(e, 520, 492, '5 kW', 38, P.main); } if (lit > 0) add(burst(P, { x: 780, y: 580, r: 205, k, op: lit, n: 18 })); add('<rect x="' + 650 * k + '" y="' + 500 * k + '" width="' + 260 * k + '" height="' + 160 * k + '" rx="' + 22 * k + '" fill="' + mix(P.extra, P.ground, 0.12 + 0.75 * lit) + '" stroke="' + P.ink + '" stroke-width="' + 6 * k + '"/>'); say(e, 780, 830, T.lamp, 32, P.ink); say(e, 520, 940, FLASH.U + ' V, ' + fmt(FLASH.C * 1e6, 0) + ' µF: ½ C U² = ' + fmt(E, 1) + ' J', 34, P.ink);
  const g = plot(P, o, { x: 1160 * k, y: 330 * k, w: 600 * k, h: 300 * k, xlim: [0, 8], ylim: [0, 6.4], xlabel: T.time, ylabel: T.eJ, k, ticks: { x: [0, 2, 4, 6, 8].map(v => [v, String(v)]), y: [0, 2, 4, 6].map(v => [v, String(v)]) } }); const pts = [[0, 0], [t, (E * t) / FLASH.charge]]; if (s > 5) pts.push([Math.min(GO, s), E]); if (out) pts.push([GO, 0], [Math.min(8, s), 0]); add(g.axes, curve(pts, g.tf, P.accent, 6, k), dot(g.tf([Math.min(8, Math.max(0, s)), now]), P.main, k, 13));
  say(e, 1160, 780, T.inside, 32, P.ink, 'start'); say(e, 1790, 780, fmt(E / FLASH.charge, 1) + ' W', 42, P.accent, 'end'); faded(e, seg(s, GO + 0.1, GO + 0.4), () => { say(e, 1160, 850, T.outside, 32, P.ink, 'start'); say(e, 1790, 850, fmt(E / FLASH.flash / 1e3, 1) + ' kW', 42, P.main, 'end'); }); faded(e, seg(s, 8.2, 8.8), () => say(e, 1475, 930, T.pDef, 38, dark(P.extra))); return { E, in: E / FLASH.charge, out: E / FLASH.flash };
}
