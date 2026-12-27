// Beyond the core course: the best gap lies between two losses, and two layers share the light.
import { photon as wave } from '../../../engine/levels.mjs';
import { layers } from '../../../engine/panel.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { seg } from '../../../engine/core.mjs';
import { limit, tandem, GAP } from '../../../engine/physics/solar.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.4, 3.2, 6, 9.4, 12.6]; const LINE = Array.from({ length: 76 }, (_, i) => 0.5 + 0.03 * i).map(E => [E, 100 * limit(E)]), TOP = LINE.reduce((a, b) => (b[1] > a[1] ? b : a)), SI = 100 * limit(GAP.silicon), TWO = 100 * tandem(GAP.perovskite, GAP.silicon), RECORD = { one: 28.1, two: 35.5 };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, two = seg(s, 6.8, 7.4), Y1 = 470, Y2 = 570 , c1 = mix(P.accent, P.ground, 0.35), c2 = mix(P.ink, P.ground, 0.25); layers(e, { x: 300, y: Y2, w: 480, parts: [{ h: 210, color: c2 }] }); say(e, 800, 690, T.silicon, 32, P.ink, 'start'); if (two > 0) faded(e, two, () => { layers(e, { x: 300, y: Y1, w: 480, parts: [{ h: 100, color: c1 }] }); say(e, 800, 530, T.perovskite, 32, P.accent, 'start'); });
  [[390, 200, P.accent, two > 0.5 ? Y1 + 60 : Y2 + 50, 26], [540, 330, P.main, Y2 + 120, 22], [690, 520, mix(P.ink, P.ground, 0.6), 900, 16]].forEach(([x, nm, c, stop, amp], i) => { for (let j = 0; j < 9; j++) { const a = s - 0.2 - 1.6 * j - 0.3 * i, y = 330 + 300 * a; if (a <= 0) continue; if (y < stop) add('<g transform="translate(' + (x * k).toFixed(1) + ' ' + (y * k).toFixed(1) + ') rotate(90)">' + wave(P, { x: 0, y: 0, k, nm, color: c, length: 120, amp }) + '</g>'); else if (i < 2 && (y - stop) / 300 < 0.6) { const f = 1 - (y - stop) / 180; add('<circle cx="' + x * k + '" cy="' + stop * k + '" r="' + 22 * k + '" fill="' + P.extra + '" fill-opacity="' + f.toFixed(2) + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '" stroke-opacity="' + f.toFixed(2) + '"/>'); } } });
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0.4, 2.8], ylim: [0, 50], xlabel: T.gapAxis, ylabel: T.limitAxis, k, ticks: { x: [0.5, 1, 1.5, 2, 2.5].map(v => [v, fmt(v, 1)]), y: [0, 10, 20, 30, 40, 50].map(v => [v, String(v)]) } }), u = seg(s, 1.2, 3); add(g.axes); if (u > 0) add(curve(LINE.slice(0, Math.max(2, Math.round(LINE.length * u))), g.tf, P.main, 6, k)); faded(e, seg(s, 2.6, 3), () => { say(e, 1757, 500, T.oneLayer, 28, P.main, 'end'); say(e, 1215, 740, T.low, 28, P.ink, 'start'); say(e, 1755, 740, T.few, 28, P.ink, 'end'); }); faded(e, seg(s, 4.4, 4.8), () => { const q = g.tf([GAP.silicon, SI]); add(dot(q, P.main, k, 15)); say(e, q[0] / k + 40, q[1] / k + 58, T.silicon + ' ' + fmt(SI, 0), 32, P.main); }); const hl = (v, t, c, n) => faded(e, seg(s, t, t + 0.4), () => { const [x, y] = g.tf([0.4, v]); add('<path d="M' + x + ' ' + y + 'h' + 560 * k + '" stroke="' + c + '" stroke-width="' + 5 * k + '" stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"/>'); say(e, 1750, y / k - 12, n + ' ' + fmt(v, v % 1 ? (v === TWO ? 0 : 1) : 0), 32, c, 'end'); }); hl(TWO, 8, P.accent, T.twoLayers); hl(RECORD.two, 10.6, dark(P.extra), T.record); faded(e, seg(s, 11, 11.4), () => say(e, 1480, 915, T.same, 32, P.ink)); return { TOP, SI, TWO, RECORD };
}
