// TEMPLATE for a new scene in the course look. Copy this folder to animations/scenes/<name>/, rename the files, then edit.
// It shows the fixed parts of the look: title and subtitle at top left, a course-style atom row (engine/atoms.mjs),
// a graph with the same axes as every other scene (engine/plot.mjs), a marker on the graph, a status label at the right.
// Rules: frame(opts) is pure (same options, same SVG), randomness only from a seed, colours only from the palette or the course atom
// colours, all numbers scaled by k = width / 1920, text only through words() and label() (kit fonts), English and Finnish text.
// Full guide: animations/STYLE-GUIDE.md.

import { r1, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ballDefs, chainRow, ATOM_RED } from '../../engine/atoms.mjs';

export const DEFAULTS = {
  clip: 'demo', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'tp', N: 12,
};
const TXT = {
  en: { demo: () => ['Title: say the one idea', 'Subtitle: say what to watch'] },
  fi: { demo: () => ['Otsikko: yksi ajatus', 'Alaotsikko: mitä katsotaan'] },
};
export const CLIPS = { demo: { clip: 'demo' } };
export function duration(o) { return 8; }   // whole cycles, so the clip loops without a seam

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const N = o.N, dx = (1100 * k) / (N + 1), x0 = 410 * k + dx, yc = 400 * k, rr = Math.min(18 * k, dx * 0.24);   // chain geometry: fits 1100 px, row at y = 400
  const phase = 2 * Math.PI * (o.t / duration(o));   // one cycle per clip
  const u = Array.from({ length: N }, (_, j) => Math.sin((Math.PI * (j + 1)) / (N + 1)) * Math.cos(phase));   // the thing being shown
  body.push(ballDefs([ATOM_RED]));   // once per picture, before any ball
  const rest = Array.from({ length: N }, (_, j) => [x0 + j * dx, yc]), pts = u.map((v, j) => [x0 + j * dx, yc - 120 * k * v]);
  body.push(chainRow(P, { pts, rest, bases: ATOM_RED, radii: rr, left: { kind: 'wall', x: x0 - dx, y: yc }, right: { kind: 'wall', x: x0 + N * dx, y: yc }, guides: 'vertical', k, loops: 3, amp: Math.min(8, dx * 0.11 / k) }));
  const pl = plot(P, o, { x: 640 * k, y: 640 * k, w: 640 * k, h: 280 * k, xlim: [0, 1], ylim: [0, 1], xlabel: o.lang === 'fi' ? 'x-akseli' : 'x axis', ylabel: o.lang === 'fi' ? 'y-akseli' : 'y axis', k, ticks: { x: [[0, '0'], [1, '1']], y: [] } });
  body.push(pl.axes, curve(Array.from({ length: 81 }, (_, i) => [i / 80, Math.sin((Math.PI * i) / 80)]), pl.tf, P.accent, 4, k));
  body.push(glowDot(st, P, ...pl.tf([0.5 + 0.5 * Math.cos(phase), Math.sin((Math.PI * (0.5 + 0.5 * Math.cos(phase))))]), 11 * k, P.extra));
  if (o.text) body.push(label(P, o, 1360 * k, 800 * k, (o.lang === 'fi' ? 'vaihe ' : 'phase ') + ((phase / (2 * Math.PI)) % 1).toFixed(2).replace('.', o.lang === 'fi' ? ',' : '.'), 52, P.extra));
  counts.phase = phase;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}
