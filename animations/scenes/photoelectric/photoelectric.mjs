// photoelectric: does the brightness or the colour of light free electrons from a metal? One photon, one electron.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as test from './clips/test.mjs';
import * as photon from './clips/photon.mjs';
import * as line from './clips/line.mjs';
import * as stopping from './clips/stopping.mjs';
import * as planck from './clips/planck.mjs';
import * as twophoton from './clips/twophoton.mjs';

const clips = { test, photon, line, stopping, planck, twophoton };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'pe', clips, txt: TXT });
