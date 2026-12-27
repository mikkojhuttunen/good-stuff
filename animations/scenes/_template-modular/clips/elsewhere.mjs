// Template: "the same mathematics elsewhere". Copy to animations/scenes/<scene>/clips/<name>.mjs and replace the example.
// Guide: themes/curriculum-fi/ideas/sama-matematiikka-muualla.md. Page units 1920 x 1080: picture on the left (x 200 to 1060), words on the right (x from 1180).
// The words T.xLabel, T.yLabel, T.match, T.answer and T.more go to text.mjs in both languages, with titles.<name> and keys.<name>.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded, match } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6, 9, 12.6];          // the five slides: question, data, translation, answer, generalisation
const DATA = [[0, 1], [1, 2], [2, 4], [3, 8]], f = x => 2 ** x;   // example only: put your own numbers in engine/physics/elsewhere.mjs

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e;
  const g = plot(P, o, { x: 200 * k, y: 310 * k, w: 860 * k, h: 520 * k, xlim: [0, 4], ylim: [0, 17], xlabel: T.xLabel, ylabel: T.yLabel, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [0, 8, 16].map(v => [v, String(v)]) } });
  add(g.axes);                                                                                                      // 1 question: the empty graph
  DATA.forEach((p, i) => faded(e, seg(s, 1.2 + 0.3 * i, 1.5 + 0.3 * i), () => add(dot(g.tf(p), P.accent, k, 12))));   // 2 data
  const u = 3 * seg(s, 4, 5.6); if (u > 0) add(curve(Array.from({ length: 61 }, (_, i) => (u * i) / 60).map(x => [x, f(x)]), g.tf, P.main, 6, k));   // 3 translation: the curve of the deck
  match(e, { x: 1180, y: 260, rows: T.match }, seg(s, 5, 5.5));                                          //   what corresponds to what, T.match: [['height', 'your quantity'], ['slope', 'your change']]
  faded(e, seg(s, 7.8, 8.4), () => { add(dot(g.tf([4, f(4)]), P.main, k, 14)); say(e, 1180, 420, T.answer, 34, P.ink, 'start'); say(e, 1180, 490, fmt(f(4), 0), 60, P.main, 'start'); });   // 4 answer
  faded(e, seg(s, 10.6, 11.2), () => say(e, 1180, 640, T.more, 34, dark(P.extra), 'start'));                      // 5 generalisation, or where it stops
  return { answer: f(4) };                                                                                         // the test compares these with the captions
}
