// fibre-optics: why light bends, the law of refraction, total internal reflection, a fibre, a sea cable, thin and thick cores, and the fastest path.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as bend from './clips/bend.mjs';
import * as law from './clips/law.mjs';
import * as critical from './clips/critical.mjs';
import * as fibre from './clips/fibre.mjs';
import * as cable from './clips/cable.mjs';
import * as thin from './clips/thin.mjs';
import * as fastest from './clips/fastest.mjs';

const clips = { bend, law, critical, fibre, cable, thin, fastest };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'fo', clips, txt: TXT });
