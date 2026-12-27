// orbits: from a ball on a string to satellites, Kepler's laws, the equation of motion solved step by step, and a third body.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as string from './clips/string.mjs';
import * as mountain from './clips/mountain.mjs';
import * as heights from './clips/heights.mjs';
import * as areas from './clips/areas.mjs';
import * as planets from './clips/planets.mjs';
import * as steps from './clips/steps.mjs';
import * as three from './clips/three.mjs';

const clips = { string, mountain, heights, areas, planets, steps, three };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ob', clips, txt: TXT });
