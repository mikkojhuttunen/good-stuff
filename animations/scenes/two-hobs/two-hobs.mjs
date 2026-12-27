// two-hobs: a hot plate against an induction hob: time, energy, eddy currents, switching off, full power and the right pot.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as race from './clips/race.mjs';
import * as where from './clips/where.mjs';
import * as eddy from './clips/eddy.mjs';
import * as off from './clips/off.mjs';
import * as full from './clips/full.mjs';
import * as metal from './clips/metal.mjs';

const clips = { race, where, eddy, off, full, metal };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'th', clips, txt: TXT });
