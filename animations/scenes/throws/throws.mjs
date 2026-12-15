// throws: high-school series, videos 2 to 4. A scene assembled from clip modules (clips/), words (text.mjs) and the shared
// drawing modules of engine/ (atoms, vectors, surfaces, plot, trace). Free flight in vacuum, g = 9.81 m/s^2, shown in slow motion.
// Look: bench palette, course ball style, course vector arrows, hatched ground (the TikZ `interface` style), Kolumbus text.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as up from './clips/up.mjs';
import * as sideways from './clips/sideways.mjs';
import { angle, maxrange } from './clips/angles.mjs';

export { G, V_UP } from './clips/up.mjs';
export { V_ANGLE } from './clips/angles.mjs';
const clips = { up, sideways, angle, maxrange };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'throws', clips, txt: TXT });
