// power-grid: how large plants are in Finland, why the phase decides, what keeps the frequency, and what wind power can do for the grid.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as sizes from './clips/sizes.mjs';
import * as sync from './clips/sync.mjs';
import * as angle from './clips/angle.mjs';
import * as limit from './clips/limit.mjs';
import * as inertia from './clips/inertia.mjs';
import * as support from './clips/support.mjs';
import * as reactive from './clips/reactive.mjs';

const clips = { sizes, sync, angle, limit, inertia, support, reactive };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'pg', clips, txt: TXT });
