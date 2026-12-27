// nuclear-plant: energy from a splitting nucleus, the chain reaction and how it is held steady, and the way from heat to electricity.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as fission from './clips/fission.mjs';
import * as binding from './clips/binding.mjs';
import * as chain from './clips/chain.mjs';
import * as moderator from './clips/moderator.mjs';
import * as plant from './clips/plant.mjs';
import * as afterheat from './clips/afterheat.mjs';
import * as delayed from './clips/delayed.mjs';

const clips = { fission, binding, chain, moderator, plant, afterheat, delayed };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'np', clips, txt: TXT });
