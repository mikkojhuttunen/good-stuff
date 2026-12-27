// dark-matter: speeds in the solar system and in a galaxy, the mass they need, and what else points to dark matter.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as solar from './clips/solar.mjs';
import * as inner from './clips/inner.mjs';
import * as visible from './clips/visible.mjs';
import * as measured from './clips/measured.mjs';
import * as halo from './clips/halo.mjs';
import * as evidence from './clips/evidence.mjs';

const clips = { solar, inner, visible, measured, halo, evidence };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'dm', clips, txt: TXT });
