// The question: dim and bright red, dim and bright blue. Which of them frees electrons?
import { plate, stream } from '../../../engine/photocell.mjs';
import { colourOf } from '../../../engine/levels.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { speed } from '../../../engine/physics/photoelectric.mjs';
import { RED, BLUE, left } from '../setup.mjs';

export const spec = { dur: 16.5, t0: 0.5, slow: 1 };
export const keys = [2.3, 6, 9, 13.4, 15.2]; const RUN = [[0, 2.2, 2, RED], [3, 5.6, 7, RED], [6.6, 9, 2, BLUE], [10, 14, 7, BLUE]];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, X = 260, now = RUN.reduce((q, r, i) => (s >= r[0] - 0.3 ? i : q), 0), out = RUN.map(([a, b, rate, nm], i) => stream(P, { k, t: s, from: a, to: b, rate, nm, plate: X, y: 350, h: 440, Ek: left(nm), seed: 'run' + i }));
  add(plate(P, { x: 170, y: 340, w: 90, h: 460, k }), ...out.map(q => q.svg)); say(e, 215, 850, T.metal, 32, P.ink); const nm = RUN[now][3]; say(e, 620, 850, T.lights[now] + ', ' + nm + ' nm', 36, dark(colourOf(P, nm)));
  say(e, 1130, 370, T.head[0], 32, P.ink, 'start'); say(e, 1545, 370, T.head[1], 32, P.ink, 'end'); say(e, 1800, 370, T.head[2], 32, P.ink, 'end'); RUN.forEach((r, i) => faded(e, i ? seg(s, r[0] - 0.3, r[0]) : 1, () => { const y = 455 + 80 * i, c = dark(colourOf(P, r[3])); say(e, 1130, y, T.lights[i], 36, c, 'start'); say(e, 1545, y, String(out[i].hits), 38, P.ink, 'end'); say(e, 1800, y, String(out[i].freed), 42, out[i].freed ? c : P.ink, 'end'); }));
  faded(e, seg(s, 3.2, 3.7) * (1 - seg(s, 6.05, 6.3)), () => say(e, 600, 912, T.wave, 32, P.ink));
  faded(e, seg(s, 13.6, 14.2), () => { say(e, 1130, 795, T.speed, 32, P.ink, 'start'); say(e, 1800, 850, fmt(Math.round(speed(left(BLUE)) / 1e4) * 10, 0) + ' km/s', 40, P.accent, 'end'); say(e, 1130, 905, T.both, 30, P.ink, 'start'); }); return { freed: out.map(q => q.freed), v: speed(left(BLUE)) };
}
