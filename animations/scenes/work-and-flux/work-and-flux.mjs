// work-and-flux: the dot product at work: pulling a sled, positive and negative work, magnetic flux, and work along a winding path.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as sled from './clips/sled.mjs';
import * as signs from './clips/signs.mjs';
import * as flux from './clips/flux.mjs';
import * as path from './clips/path.mjs';

const clips = { sled, signs, flux, path };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'wf', clips, txt: TXT });
