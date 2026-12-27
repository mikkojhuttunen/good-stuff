// decay-chance: chance in radioactive decay. Nuclei as coins, counting pulses, how long to measure, and dating a bone with carbon-14.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as coins from './clips/coins.mjs';
import * as pulses from './clips/pulses.mjs';
import * as longer from './clips/longer.mjs';
import * as bone from './clips/bone.mjs';

const clips = { coins, pulses, longer, bone };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'dc', clips, txt: TXT });
