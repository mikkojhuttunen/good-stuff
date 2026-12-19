// ramp: high-school series, video 6 and a follow-up. Energy on a ramp (clips/blocks.mjs) and a rolling can with a thin or a thick
// liquid inside (clips/liquid.mjs). A scene assembled from clip modules, words (text.mjs) and the shared drawing modules of engine/
// (bodies, surfaces, vectors, bars, plot, trace). Physics: engine/physics/mechanics.mjs (slideAlong), engine/physics/rolling.mjs (rollingCan).
// Look: bench palette, course ball shading carried over to blocks, hatched surfaces (TikZ `interface`), Kolumbus text.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as blocks from './clips/blocks.mjs';
import * as liquid from './clips/liquid.mjs';

export { G, H_DROP, W_RUN, Q_FLAT, PATHS } from './clips/blocks.mjs';
export { THETA, R_CAN, L_RAMP, C_THIN, C_THICK } from './clips/liquid.mjs';
const clips = { blocks, liquid };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ramp', clips, txt: TXT });
