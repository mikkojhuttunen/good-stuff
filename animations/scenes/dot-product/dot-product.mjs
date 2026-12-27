// dot-product: length times shadow, components, and the angle between long lists (mathematics half of work-and-flux).
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as shadow from './clips/shadow.mjs';
import * as components from './clips/components.mjs';
import * as many from './clips/many.mjs';

const clips = { shadow, components, many };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'dp', clips, txt: TXT });
