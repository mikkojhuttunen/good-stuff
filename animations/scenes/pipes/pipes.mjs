// pipes: physics of music. Resonances of an open pipe (1, 2, 3 × f1) and of a pipe closed at one end (1, 3, 5 × f1); clip `pressure` adds the pressure.
// Scene from clip modules (engine/scene-kit.mjs); physics: engine/physics/music.mjs; drawing: surfaces (hatched closed end). Look: bench palette, Kolumbus text.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as open from './clips/open.mjs';
import * as closed from './clips/closed.mjs';
import * as pressure from './clips/pressure.mjs';

const clips = { open, closed, pressure };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'pipes', clips, txt: TXT });
