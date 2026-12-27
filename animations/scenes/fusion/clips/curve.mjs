// The binding energy curve climbed from the light end.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { choices } from '../../../engine/story.mjs';
import { M, per, DT } from '../../../engine/physics/fusion.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const LINE = ['H-1', 'H-2', 'H-3', 'He-4', 'C-12', 'O-16', 'Fe-56', 'Kr-92', 'Sn-120', 'Ba-141', 'U-235'], FISSION = 200 / 235;
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 210 * k, y: 330 * k, w: 760 * k, h: 460 * k, xlim: [0, 245], ylim: [0, 9.8], xlabel: T.nucleons, ylabel: T.perNucleon, k, ticks: { x: [0, 50, 100, 150, 200].map(v => [v, String(v)]), y: [0, 2, 4, 6, 8].map(v => [v, String(v)]) } }), at = n => g.tf([M[n][1], per(n)]), px = p => [p[0] / k, p[1] / k]; add(g.axes);
  add(curve(LINE.map(n => [M[n][1], per(n)]), g.tf, P.ink, 5, k)); const name = (n, dx, dy, c, a = 'start') => { const q = px(at(n)); add(dot(at(n), c, k, 13)); say(e, q[0] + dx, q[1] + dy, n, 32, c, a); }; name('Fe-56', 0, -28, dark(P.extra), 'middle'); name('U-235', 0, 50, P.accent, 'middle'); name('H-2', 24, 12, P.main); faded(e, seg(s, 4, 4.5), () => name('He-4', 26, 14, P.main));
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.curve, 430, 560); const a = px(at('H-2')), b = px(at('He-4')), w = eio(seg(s, 4.4, 6)); if (w > 0.05) arrow(e, [a[0], a[1] - 14], [a[0] + (b[0] - a[0]) * w, a[1] - 14 + (b[1] + 30 - a[1]) * w], P.main, 10); const c = px(at('U-235')), v = eio(seg(s, 9, 10.4)); if (v > 0.05) [['Ba-141', 24], ['Kr-92', 58]].forEach(([n, up]) => { const d = px(at(n)); arrow(e, [c[0] - 6, c[1] - up], [c[0] - 6 + (d[0] + 6 - c[0]) * v, c[1] - up + (d[1] - c[1]) * v], P.accent, 9); if (v > 0.95) name(n, 0, 50, P.accent, 'middle'); });
  const X = 1010, row = (y, t1, t2, c, on) => faded(e, on, () => { say(e, X, y, t1, 32, c, 'start'); say(e, X, y + 50, t2, 38, c, 'start'); }); row(400, T.fusion, fmt(DT / 5, 1) + ' MeV', P.main, seg(s, 5.6, 6.1)); row(530, T.fission, fmt(FISSION, 1) + ' MeV', P.accent, seg(s, 10, 10.5)); faded(e, seg(s, 13.2, 13.8), () => { say(e, X, 660, T.times, 34, P.ink, 'start'); }); faded(e, seg(s, 17, 17.6), () => { add(dotted([g.tf([56, 0]), g.tf([56, per('Fe-56')])], dark(P.extra), k, 6)); say(e, px(g.tf([62, 0]))[0], px(g.tf([0, 1]))[1], T.end, 32, dark(P.extra), 'start'); }); return { fusion: DT / 5, fission: FISSION, ratio: DT / 5 / FISSION };
}
