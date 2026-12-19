// Clip `closed`: a pipe closed at one end, resonances 1, 3, 5 × the lowest (an octave lower than the open pipe of the same length). Drawing in tubes.mjs.
import { drawTubes } from './tubes.mjs';
export const keys = [0.0, 0.417, 0.83333, 1.667];
export const spec = { dur: 12, t0: 0.6, slow: 0.5 };
export function draw(e) { drawTubes(e, false); return { open: false }; }
