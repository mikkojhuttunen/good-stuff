// lamp-circuits: is current used up in a lamp? Lamps in series and in parallel, voltage as height, resistances together, and a real battery.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as used from './clips/used.mjs';
import * as series from './clips/series.mjs';
import * as parallel from './clips/parallel.mjs';
import * as remove from './clips/remove.mjs';
import * as height from './clips/height.mjs';
import * as together from './clips/together.mjs';
import * as real from './clips/real.mjs';

const clips = { used, series, parallel, remove, height, together, real };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'lc', clips, txt: TXT });
