// exponential: the mathematics half of the capacitor and decay videos. No physics words here.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as factor from './clips/factor.mjs';
import * as natural from './clips/natural.mjs';
import * as approach from './clips/approach.mjs';
import * as caffeine from './clips/caffeine.mjs';

const clips = { factor, approach, natural, caffeine };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ex', clips, txt: TXT });
