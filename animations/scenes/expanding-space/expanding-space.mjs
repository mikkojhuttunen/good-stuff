// expanding-space: light that stretches with space, spectral lines, Hubble's law, the age of the universe, the background radiation, the farthest galaxy, and what does not grow.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as stretch from './clips/stretch.mjs';
import * as lines from './clips/lines.mjs';
import * as hubble from './clips/hubble.mjs';
import * as age from './clips/age.mjs';
import * as glow from './clips/glow.mjs';
import * as far from './clips/far.mjs';
import * as bound from './clips/bound.mjs';

const clips = { stretch, lines, hubble, age, glow, far, bound };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'es', clips, txt: TXT });
