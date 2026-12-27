// superposition: what happens when waves meet. Pulses on a rope, the end of a rope, two sources in water, two loudspeakers, noise cancelling, a coated lens, and where the energy goes.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as cross from './clips/cross.mjs';
import * as end from './clips/end.mjs';
import * as water from './clips/water.mjs';
import * as walk from './clips/walk.mjs';
import * as headphones from './clips/headphones.mjs';
import * as energy from './clips/energy.mjs';
import * as coating from './clips/coating.mjs';

const clips = { cross, end, water, walk, headphones, energy, coating };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'su', clips, txt: TXT });
