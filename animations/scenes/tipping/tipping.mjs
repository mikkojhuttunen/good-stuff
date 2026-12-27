// tipping: Venus and the runaway greenhouse, feedback, tipping points and hysteresis, the overturning of the Atlantic.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as twins from './clips/twins.mjs';
import * as feedback from './clips/feedback.mjs';
import * as limit from './clips/limit.mjs';
import * as push from './clips/push.mjs';
import * as loop from './clips/loop.mjs';
import * as ocean from './clips/ocean.mjs';
import * as three from './clips/three.mjs';

const clips = { twins, feedback, limit, push, loop, ocean, three };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'tp', clips, txt: TXT });
