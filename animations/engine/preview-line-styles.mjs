// Preview every registered line style on a few test curves: one SVG sheet to judge a new style.
//   node preview.mjs [out.svg] [my-styles.mjs ...]     (extra modules register their styles first)
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LINE_STYLES, drawLine } from './line-styles.mjs';

const out = process.argv[2] || 'preview.svg';
for (const m of process.argv.slice(3)) await import(pathToFileURL(resolve(m)).href);

const curves = {
  wave: (x0, y0, w, h) => Array.from({ length: 161 }, (_, i) => [x0 + w * i / 160, y0 + h * 0.32 * Math.sin(3 * Math.PI * i / 160)]),
  loop: (x0, y0, w, h) => Array.from({ length: 161 }, (_, i) => { const a = 2 * Math.PI * i / 160; return [x0 + w / 2 + w * 0.36 * Math.cos(a), y0 + h * 0.36 * Math.sin(a)]; }),
  zigzag: (x0, y0, w, h) => [[x0, y0 + h * 0.3], [x0 + w * 0.3, y0 - h * 0.3], [x0 + w * 0.6, y0 + h * 0.3], [x0 + w, y0 - h * 0.3]],
};
const grounds = [['#0F1420', '#F2B84B', '#E8ECF2'], ['#FFFFFF', '#12355B', '#333333']];
const names = Object.keys(LINE_STYLES), cw = 300, ch = 150, cols = Object.keys(curves).length * grounds.length;
let s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (160 + cols * cw) + '" height="' + (names.length * ch + 40) + '" font-family="Inter, Helvetica, Arial, sans-serif">';
s += '<rect width="100%" height="100%" fill="#888"/>';
names.forEach((name, r) => {
  s += '<text x="12" y="' + (40 + r * ch + ch / 2) + '" font-size="20" font-weight="700" fill="#111">' + name + '</text>';
  let c = 0;
  for (const [g, col, ink] of grounds) for (const [cn, fn] of Object.entries(curves)) {
    const x = 160 + c * cw, y = 40 + r * ch;
    s += '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (cw - 8) + '" height="' + (ch - 8) + '" fill="' + g + '"/>';
    s += drawLine(name, { pts: fn(x + 24, y + ch / 2, cw - 48, ch - 20), color: col, ink, width: 4, t: 0, seed: name + cn, uid: 'p' + r + '-' + c, opts: {} });
    if (r === 0) s += '<text x="' + (x + 10) + '" y="26" font-size="14" fill="#111">' + cn + '</text>';
    c++;
  }
});
writeFileSync(out, s + '</svg>');
console.log(out, names.length, 'styles');
