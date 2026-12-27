#!/usr/bin/env node
// Write the frozen SVG figures (for slide programs and video editors): node figures.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { placeholderSvg } from './placeholder.mjs';

export const NAMES = ['neutral', 'walk_on', 'introduce', 'point', 'think', 'wonder', 'predict', 'surprise', 'confusion', 'satisfaction', 'excitement', 'write'];
export const svgFile = (character, pose) => '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">'
  + placeholderSvg({ pose, character, x: 150, y: 285, height: 250 }) + '</svg>\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const c of ['stickman', 'miniman']) for (const p of NAMES) writeFileSync(new URL('figures/' + c + '-' + p + '.svg', import.meta.url), svgFile(c, p));
}
