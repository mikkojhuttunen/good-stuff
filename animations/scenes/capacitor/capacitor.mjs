// capacitor: charging and discharging through a resistor. The physics half of the exponential-function video.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as charge from './clips/charge.mjs';
import * as why from './clips/why.mjs';
import * as tau from './clips/tau.mjs';
import * as discharge from './clips/discharge.mjs';
import * as leak from './clips/leak.mjs';
import * as switching from './clips/switching.mjs';

const clips = { charge, why, tau, discharge, leak, switching };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'cp', clips, txt: TXT });
