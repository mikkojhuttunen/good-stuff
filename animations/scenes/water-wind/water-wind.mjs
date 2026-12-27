// water-wind: what turns the generator? Falling water at Imatra, moving air at Piiparinmäki, and how they work together.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as fall from './clips/fall.mjs';
import * as river from './clips/river.mjs';
import * as air from './clips/air.mjs';
import * as curve from './clips/curve.mjs';
import * as betz from './clips/betz.mjs';
import * as together from './clips/together.mjs';
import * as heat from './clips/heat.mjs';

const clips = { fall, river, air, curve, betz, together, heat };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ww', clips, txt: TXT });
