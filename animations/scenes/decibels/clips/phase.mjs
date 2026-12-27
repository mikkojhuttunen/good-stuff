// Beyond the core: two equal tones are not two vacuum cleaners. Now the waves add, not the intensities.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { speaker } from '../../../engine/sounds.mjs';
import { tones } from '../../../engine/physics/sound.mjs';
import { seg, eio } from '../../../engine/core.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 5.2, 8.2, 12.4];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, shown = seg(s, 1.2, 1.7), phi = (Math.PI / 2) * (eio(seg(s, 3.2, 4.8)) + eio(seg(s, 6, 7.8))), X = 230, W = 700, wave = (y, f, c, w, d = '') => { add(dotted([[X * k, y * k], [(X + W) * k, y * k]], P.ink, k, 2), curve(Array.from({ length: 141 }, (_, i) => i / 140).map(u => [u, f(u * 6 * Math.PI - s * 2.2)]), ([u, v]) => [(X + W * u) * k, (y - 44 * v) * k], c, w, k, d)); };
  wave(370, Math.sin, P.accent, 6); wave(500, u => Math.sin(u - phi), dark(P.extra), 6); add(speaker(P, { x: 128, y: 370, z: 0.45, k }), speaker(P, { x: 128, y: 500, z: 0.45, k, color: P.extra })); say(e, 210, 380, '1', 38, P.accent, 'end'); say(e, 210, 510, '2', 38, dark(P.extra), 'end'); faded(e, shown, () => { wave(710, u => Math.sin(u) + Math.sin(u - phi), P.main, 8); say(e, 210, 720, '1 + 2', 38, P.main, 'end'); });
  const L = tones(phi), deg = (phi * 180) / Math.PI; faded(e, shown, () => { say(e, 230, 880, T.shift + ' ' + fmt(deg, 0) + '°', 36, P.ink, 'start'); say(e, 930, 880, L < -30 ? T.silent : (L > 0 ? '+' : '−') + fmt(Math.abs(L), 0) + ' dB', 48, P.main, 'end'); say(e, 230, 940, T.square, 30, P.ink, 'start'); });
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 185], ylim: [-25, 10], xlabel: T.shiftDeg, ylabel: T.change, k, ticks: { x: [0, 90, 180].map(v => [v, v + '°']), y: [-20, -10, 0, 6].map(v => [v, String(v).replace('-', '−')]) } }), end = Math.min(deg, 173.5); add(g.axes, dotted([g.tf([0, 0]), g.tf([185, 0])], P.ink, k, 3));
  faded(e, shown, () => { add(curve(Array.from({ length: 121 }, (_, i) => (end * i) / 120).map(d => [d, tones((d * Math.PI) / 180)]), g.tf, P.main, 6, k)); if (deg < 173) add(dot(g.tf([deg, L]), P.main, k, 14)); }); faded(e, seg(s, 9.6, 10), () => { add(curve([[0, 3.01], [180, 3.01]], g.tf, P.accent, 5, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); const q = g.tf([4, 3]); say(e, 1745, q[1] / k - 16, T.mixed, 30, P.accent, 'end'); say(e, 1460, 912, T.other[0], 31, P.ink); say(e, 1460, 957, T.other[1], 31, P.ink); }); return { deg, L };
}
