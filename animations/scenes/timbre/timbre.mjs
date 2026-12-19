// timbre: physics of music. A note is a sum of harmonics (clip `build`); sawtooth, square and triangle share a pitch but not a tone colour (clip `shapes`).
// Scene from clip modules (engine/scene-kit.mjs); physics: engine/physics/music.mjs; drawing: plot, trace. Look: bench palette, Kolumbus text.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as build from './clips/build.mjs';
import * as shapes from './clips/shapes.mjs';

const clips = { build, shapes };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'timbre', clips, txt: TXT });
