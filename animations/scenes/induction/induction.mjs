// induction: a magnet and a coil. The physics halves of the derivative video: the voltage is the slope of the flux.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as inout from './clips/inout.mjs';
import * as through from './clips/through.mjs';
import * as turns from './clips/turns.mjs';
import * as speed from './clips/speed.mjs';
import * as lenz from './clips/lenz.mjs';
import * as long from './clips/long.mjs';
import * as length from './clips/length.mjs';

const clips = { inout, through, turns, speed, lenz, long, length };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'in', clips, txt: TXT });
