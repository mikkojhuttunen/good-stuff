// generator: a loop turning in a magnetic field. The physics half of the circle-and-sine video: alternating voltage.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as flux from './clips/flux.mjs';
import * as loop from './clips/loop.mjs';
import * as speed from './clips/speed.mjs';
import * as rms from './clips/rms.mjs';
import * as coast from './clips/coast.mjs';
import * as poles from './clips/poles.mjs';

const clips = { flux, loop, speed, rms, coast, poles };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ge', clips, txt: TXT });
