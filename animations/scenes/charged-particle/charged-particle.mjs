// charged-particle: force, circle, velocity selector, spiral and cyclotron, and where the constant period ends. The physics half of cross-product.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as force from './clips/force.mjs';
import * as circle from './clips/circle.mjs';
import * as selector from './clips/selector.mjs';
import * as helix from './clips/helix.mjs';
import * as cyclotron from './clips/cyclotron.mjs';
import * as late from './clips/late.mjs';

const clips = { force, circle, selector, helix, cyclotron, late };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'pa', clips, txt: TXT });
