// optical-table: set-ups on a semi-3D optical table (engine/table3d.mjs), traced with the shared ray tracer.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as view from './clips/view.mjs';
import * as tilt from './clips/tilt.mjs';

const clips = { view, tilt };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ot', clips, txt: TXT });
