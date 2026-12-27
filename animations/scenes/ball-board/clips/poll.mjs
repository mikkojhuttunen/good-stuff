// The same mathematics elsewhere: how exact is a poll of a thousand people? The question and the share of 55 per cent are invented.
import { say, faded } from '../../../engine/pair.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { crowd } from '../../../engine/ballboard.mjs';
import { poll, margin, rng } from '../../../engine/physics/chance.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.4, 8, 12.4]; const TRUE = 0.55, R = rng(22), ONE = Array.from({ length: 1000 }, () => (R() < TRUE ? 1 : 0)), first = ONE.reduce((a, b) => a + b) / 1000, SIZES = [100, 1000, 10000], POLLS = SIZES.map((n, i) => { const r = rng(90 + i); return Array.from({ length: 40 }, () => poll(n, TRUE, r)); }); POLLS[1][0] = first;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, on = seg(s, 0.8, 1.8), shown = Math.round(1000 * on); crowd(e, { x: 150, y: 280, cols: 40, gap: 21, r: 7, list: ONE.map((v, i) => (i < shown ? v : 0)) }); say(e, 560, 850, T.ask, 40, P.ink); if (on >= 1) say(e, 560, 915, T.yes + ' ' + fmt(100 * first, 1) + ' %', 46, P.accent); else say(e, 560, 915, '?', 46, P.accent);
  const Y = [370, 520, 670], g = plot(P, o, { x: 1230 * k, y: 330 * k, w: 510 * k, h: 440 * k, xlim: [40, 70], ylim: [0, 1], xlabel: T.result, ylabel: '', k, ticks: { x: [40, 45, 50, 55, 60, 65, 70].map(v => [v, v % 10 ? '' : String(v)]), y: [] } }); add(g.axes); const tx = v => g.tf([v, 0])[0]; add(dotted([[tx(55), 300 * k], [tx(55), 770 * k]], P.main, k, 6)); say(e, tx(55) / k, 285, T.truth, 32, P.main);
  const lane = (i, u, few) => { if (u <= 0) return; const n = SIZES[i], y = Y[i], m = 100 * margin(n, TRUE), C = [dark(P.extra), P.accent, P.ink][i]; POLLS[i].slice(0, few || Math.ceil(40 * u)).forEach((v, j) => add('<circle cx="' + tx(100 * v) + '" cy="' + (y - 34 + ((j * 17) % 40) * 1.6) * k + '" r="' + 8 * k + '" fill="' + C + '" fill-opacity=".75"/>')); if (!few && u >= 1) { add('<path d="M' + tx(55 - m) + ' ' + (y + 52) * k + 'H' + tx(55 + m) + '" stroke="' + C + '" stroke-width="' + 6 * k + '"/>'); say(e, 1745, y + 10, '± ' + fmt(m, 0), 40, C, 'start'); } say(e, 1215, y + 8, String(n).replace(/(\d\d)(\d{3})$/, '$1 $2'), 34, C, 'end'); };
  if (s > 1.8) lane(1, s < 3.4 ? 0.01 : seg(s, 3.4, 4.6), s < 3.4 ? 1 : 0); lane(0, seg(s, 6, 7.2)); lane(2, seg(s, 8.6, 9.8)); faded(e, seg(s, 10.2, 10.6), () => say(e, 1470, 925, T.pollRule, 38, P.main)); return { first, margins: SIZES.map(n => margin(n, TRUE)), inside: POLLS.map((p, i) => p.filter(v => Math.abs(v - TRUE) <= margin(SIZES[i], TRUE)).length) };
}
