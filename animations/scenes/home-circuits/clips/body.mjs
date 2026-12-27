// Currents through a person against the fuse, on a scale where every step is ten times more.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { arrow } from '../../../engine/plane.mjs';
import { bodyCurrent, BODY, FUSE, RCD } from '../../../engine/physics/safety.mjs';
import { stroke, box, soft, choices } from '../draw.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const X0 = 200, D = 230, Y = 520, at = I => X0 + D * Math.log10(I / 1e-3);
export function draw(e) {
  const { P, k, T, s, fmt, dark } = e; const zones = [[1e-3, 1e-2, soft(P, P.extra, 0.18)], [1e-2, 3e-2, soft(P, P.extra, 0.45)], [3e-2, 100, soft(P, P.main, 0.45)]]; for (const [a, b, c] of zones) box(e, at(a), Y - 30, at(b) - at(a), 60, c, 0, 2); [[1e-3, '1 mA'], [1e-2, '10 mA'], [0.1, '100 mA'], [1, '1 A'], [10, '10 A'], [100, '100 A']].forEach(([v, n]) => { stroke(e, [[at(v), Y + 30], [at(v), Y + 46]], P.ink, 4); say(e, at(v), Y + 82, n, 30, P.ink); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.body, 300, 720); faded(e, seg(s, 3.8, 4.3), () => { say(e, at(3e-3), Y + 130, T.zones[0], 30, P.ink); say(e, at(1.75e-2), Y + 130, T.zones[1], 30, dark(P.extra)); say(e, at(1.7), Y + 130, T.zones[2], 30, P.main); });
  const mark = (I, y, text, col, t, anchor = 'middle', dx = 0) => faded(e, seg(s, t, t + 0.5), () => { arrow(e, [at(I), y + 14], [at(I), Y - 36], col, 9); say(e, at(I) + dx, y, text, 34, col, anchor); }); mark(bodyCurrent(BODY.dry), 370, T.dry + ' ' + fmt(bodyCurrent(BODY.dry) * 1e3, 0) + ' mA', P.accent, 5.2, 'end', 14); mark(bodyCurrent(BODY.wet), 330, T.wet + ' ' + fmt(bodyCurrent(BODY.wet) * 1e3, 0) + ' mA', P.main, 9.4, 'start', -14); mark(FUSE, 370, T.fuse + ' 16 A', P.ink, 13.6);
  faded(e, seg(s, 5.4, 5.9), () => say(e, 120, 712, '230 V / 2000 Ω = 115 mA', 36, P.accent, 'start')); faded(e, seg(s, 9.6, 10.1), () => say(e, 120, 768, '230 V / 1000 Ω = 230 mA', 36, P.main, 'start')); faded(e, seg(s, 13.8, 14.3), () => say(e, 120, 824, T.seventy, 36, P.ink, 'start')); faded(e, seg(s, 17.6, 18.1), () => { say(e, 120, 900, T.rule, 38, P.main, 'start'); }); return { dry: bodyCurrent(BODY.dry) * 1e3, wet: bodyCurrent(BODY.wet) * 1e3, times: FUSE / bodyCurrent(BODY.wet) };
}
