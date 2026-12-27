// A screen: blue light goes in, two sizes of dots turn part of it into green and red.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { photon, colourOf, nmX, VISIBLE } from '../../../engine/levels.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { glow, HC } from '../../../engine/physics/quantum.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const BLUE = 450, GREEN = glow(2.5), RED = glow(5.5), LIM = [400, 700], peak = (nm, c, w) => Math.exp(-(((nm - c) / w) ** 2));
const tint = (P, nm) => colourOf(P, nm === BLUE ? 470 : nm);   // the colour table turns violet too early
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, F = 480, ys = [420, 520, 620]; add('<rect x="' + 130 * k + '" y="' + 370 * k + '" width="' + 60 * k + '" height="' + 300 * k + '" rx="' + 10 * k + '" fill="' + tint(P, BLUE) + '" fill-opacity=".8" stroke="' + P.ink + '" stroke-width="' + 5 * k + '"/>'); say(e, 110, 720, T.led, 32, P.ink, 'start'); const film = seg(s, 4.2, 4.8); faded(e, film, () => { add('<rect x="' + (F - 28) * k + '" y="' + 350 * k + '" width="' + 56 * k + '" height="' + 340 * k + '" rx="' + 8 * k + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); for (let i = 0; i < 9; i++) { const big = i % 2, y = 380 + 35 * i; add('<circle cx="' + (F + (big ? -4 : 6)) * k + '" cy="' + y * k + '" r="' + (big ? 15 : 8) * k + '" fill="' + colourOf(P, big ? RED : GREEN) + '" stroke="' + P.ink + '" stroke-width="' + 2.5 * k + '"/>'); } say(e, F, 740, T.film, 32, P.ink); });
  const run = (x0, x1, y, nm, ph) => { const u = (((s * 0.45 + ph) % 1) + 1) % 1; add(photon(P, { x: x0 + (x1 - x0) * (0.45 + 0.55 * u), y, k, nm, color: tint(P, nm), length: 110, amp: 20, op: Math.min(1, 6 * u, 6 * (1 - u) + 0.15) })); }; ys.forEach((y, i) => run(200, F - 40, y, BLUE, i / 3)); faded(e, seg(s, 5.2, 5.8), () => { run(F + 30, 760, 420, GREEN, 0.1); run(F + 30, 760, 620, RED, 0.55); run(F + 30, 760, 520, BLUE, 0.8); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.screen, 720, 440); faded(e, seg(s, 8.8, 9.4), () => { const g = plot(P, o, { x: 880 * k, y: 370 * k, w: 500 * k, h: 300 * k, xlim: LIM, ylim: [0, 1.15], xlabel: T.wavelength, ylabel: T.light, k, ticks: { x: [400, 500, 600, 700].map(v => [v, String(v)]), y: [] } }), L = Array.from({ length: 151 }, (_, i) => 400 + 2 * i); add(g.axes); [[BLUE, 14, 1], [GREEN, 18, 0.85], [RED, 18, 0.85]].forEach(([c, w, h]) => { add(curve(L.map(l => [l, h * peak(l, c, w)]), g.tf, tint(P, c), 8, k)); say(e, g.tf([c, h])[0] / k, g.tf([c, h])[1] / k - 16, fmt(c, 0), 30, P.ink); }); });
  faded(e, seg(s, 13, 13.6), () => say(e, 120, 840, T.enough + ' ' + [BLUE, GREEN, RED].map(l => fmt(HC / l, 1)).join(' > ') + ' eV', 36, P.main, 'start')); faded(e, seg(s, 17, 17.6), () => say(e, 120, 910, T.never, 36, dark(P.extra), 'start')); return { green: GREEN, red: RED, E: [BLUE, GREEN, RED].map(l => HC / l) };
}
