// alpha-beta-gamma: what leaves a nucleus, what stops it, the range of alpha particles, halving layers, an X-ray picture, radon in the lungs, and distance.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as kinds from './clips/kinds.mjs';
import * as shields from './clips/shields.mjs';
import * as air from './clips/air.mjs';
import * as halving from './clips/halving.mjs';
import * as xray from './clips/xray.mjs';
import * as inside from './clips/inside.mjs';
import * as distance from './clips/distance.mjs';

const clips = { kinds, shields, air, halving, xray, inside, distance };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ab', clips, txt: TXT });
