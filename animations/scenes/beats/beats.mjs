// beats: physics of music. Two close tones beat (clip `beat`); the piano scale against pure ratios (clip `intervals`).
// Scene from clip modules (engine/scene-kit.mjs); physics: engine/physics/music.mjs; drawing: plot, trace. Look: bench palette, Kolumbus text.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as beat from './clips/beat.mjs';
import * as intervals from './clips/intervals.mjs';

export { F1, F2, WIN } from './clips/beat.mjs';
const clips = { beat, intervals };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'beats', clips, txt: TXT });
