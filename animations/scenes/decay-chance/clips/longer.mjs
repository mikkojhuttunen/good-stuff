// How long to measure: the error shrinks with the square root of the count.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { rng, pulses } from '../../../engine/physics/chance.mjs';
import { RATE } from '../setup.mjs';

export const spec = { dur: 13.5, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.6, 8.2, 11.8]; const lg = Math.log10, ROWS = [[10, 25], [40, 100], [4000, 10000]], AT = [1.4, 3.8, 6.4], TRACE = (() => { const one = pulses(RATE, 10000, 17); let sum = 0; const out = []; one.forEach((v, i) => { sum += v; if (i >= 3 && (i < 100 || i % 10 === 0) && (i < 1000 || i % 60 === 0)) out.push([lg(i + 1), sum / (i + 1)]); }); return out; })();

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 800 * k, h: 480 * k, xlim: [lg(4), 4], ylim: [1.2, 3.8], xlabel: T.sec, ylabel: T.rate, k, ticks: { x: [10, 100, 1000, 10000].map(v => [lg(v), String(v).replace(/(\d\d)(\d{3})$/, '$1 $2')]), y: [1.5, 2.5, 3.5].map(v => [v, fmt(v, 1)]) } }), end = lg(4) + (lg(10) - lg(4)) * seg(s, 0.6, 1.4) + (lg(40) - 1) * seg(s, 3, 3.8) + (lg(4000) - lg(40)) * seg(s, 5.4, 6.4) + (4 - lg(4000)) * seg(s, 8.6, 9), band = sg => Array.from({ length: 80 }, (_, i) => lg(4) + ((4 - lg(4)) * i) / 79).map(x => [x, RATE + sg * Math.sqrt(RATE / 10 ** x)]); add(g.axes);
  faded(e, seg(s, 9, 9.6), () => { add('<path d="M' + [...band(1), ...band(-1).reverse()].map(g.tf).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z" fill="' + P.accent + '" fill-opacity=".22"/>'); }); add(dotted([g.tf([lg(4), RATE]), g.tf([4, RATE])], P.ink, k, 4)); const pts = TRACE.filter(q => q[0] <= end + 1e-9); if (pts.length > 1) add(curve(pts, g.tf, P.main, 5, k), dot(g.tf(pts[pts.length - 1]), P.main, k, 13));
  faded(e, 1 - seg(s, 5, 5.4), () => say(e, 985, g.tf([4, RATE])[1] / k - 18, T.trueRate, 32, P.ink, 'end')); say(e, 1330, 360, T.pulses, 36, P.ink, 'end'); say(e, 1560, 360, T.error, 36, P.ink, 'end'); say(e, 1790, 360, T.percent, 36, P.ink, 'end'); ROWS.forEach(([sec, n], i) => faded(e, seg(s, AT[i], AT[i] + 0.4), () => { const y = 450 + 95 * i; say(e, 1330, y, String(n).replace(/(\d\d)(\d{3})$/, '$1 $2'), 48, P.main, 'end'); say(e, 1560, y, '± ' + Math.sqrt(n), 48, P.ink, 'end'); say(e, 1790, y, fmt(100 / Math.sqrt(n), 0) + ' %', 48, P.accent, 'end'); })); faded(e, seg(s, 9.4, 9.8), () => { say(e, 1460, 780, T.rule, 42, P.main); say(e, 1460, 850, T.same, 34, P.ink); }); return { percent: ROWS.map(q => 100 / Math.sqrt(q[1])), counts: ROWS.map(q => q[0] * RATE), last: TRACE[TRACE.length - 1][1] };
}
