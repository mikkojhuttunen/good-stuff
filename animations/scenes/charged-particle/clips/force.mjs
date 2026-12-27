// The same picture as in cross-product: v and B span a parallelogram, the force is q v x B.
import { eio, seg } from '../../../engine/core.mjs';
import { say, minus } from '../../../engine/pair.mjs';
import { spanned, sine } from '../../cross-product/draw.mjs';
import { F0 } from '../setup.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5, 7.8, 9.8];

export function draw(e) {
  const { P, o, T, s, dark } = e, alpha = 30 + 60 * eio(seg(s, 1, 2.6)) + 90 * eio(seg(s, 3.4, 4.8)) + 90 * eio(seg(s, 5.8, 7.4)), sign = s < 8.4 ? 1 : -1; spanned(e, { alpha, a: 330, b: 270, names: ['v', 'B'], sign, colors: [P.main, P.accent] });
  say(e, 110, 260, sign > 0 ? T.proton : T.electron, 38, sign > 0 ? P.main : P.accent, 'start'); say(e, 440, 260, 'v = 1000 km/s', 34, P.ink, 'start'); say(e, 740, 260, 'B = 0' + (o.lang === 'fi' ? ',' : '.') + '1 T', 34, P.ink, 'start');
  const F = sine(e, { alpha, seen: alpha, max: F0 * 1e15, sign, ticks: [[-16, '−16'], [0, '0'], [8, '8'], [16, '16']], xlabel: T.angle, ylabel: T.forceAx }); say(e, 1470, 915, 'F = qvB sin α = ' + minus(o, Math.round(F) + 0) + ' fN', 44, dark(P.extra));
  const up = Math.sin((alpha * Math.PI) / 180) * sign; say(e, 700, 935, Math.abs(up) < 0.02 ? T.none : up > 0 ? T.out : T.into, 36, dark(P.extra)); return { alpha, F, sign };
}
