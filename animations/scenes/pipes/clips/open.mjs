// Clip `open`: a pipe open at both ends, resonances 1, 2, 3 × the lowest. Drawing in tubes.mjs.
import { drawTubes } from './tubes.mjs';
export const keys = [0.0, 0.417, 0.83333, 1.667];
export const spec = { dur: 12, t0: 0.6, slow: 0.5 };
export function draw(e) { drawTubes(e, true); return { open: true }; }
