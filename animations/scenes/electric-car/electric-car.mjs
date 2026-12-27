// electric-car: how far a battery takes a car, how long charging takes, and why speed matters.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as range from './clips/range.mjs';
import * as winter from './clips/winter.mjs';
import * as charge from './clips/charge.mjs';
import * as power from './clips/power.mjs';
import * as trip from './clips/trip.mjs';
import * as speed from './clips/speed.mjs';

const clips = { range, winter, charge, power, trip, speed };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ec', clips, txt: TXT });
