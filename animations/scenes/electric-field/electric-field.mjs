// electric-field: Coulomb's law, field lines, plates, potential as height, and where the even field ends.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as coulomb from './clips/coulomb.mjs';
import * as lines from './clips/lines.mjs';
import * as plates from './clips/plates.mjs';
import * as height from './clips/height.mjs';
import * as landscape from './clips/landscape.mjs';
import * as edge from './clips/edge.mjs';

const clips = { coulomb, lines, plates, height, landscape, edge };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ef', clips, txt: TXT });
