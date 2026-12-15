// TEMPLATE for a scene built from clip modules (see README.md in this folder). Rename the file and the uid.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as demo from './clips/demo.mjs';

const clips = { demo };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'tm', clips, txt: TXT });
