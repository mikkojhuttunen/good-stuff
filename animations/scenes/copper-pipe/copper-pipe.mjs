// copper-pipe: why a magnet falls slowly in a copper pipe. Currents in the pipe, balance of forces, heat, other metals, the same equation for a parachute, and brakes.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as race from './clips/race.mjs';
import * as rings from './clips/rings.mjs';
import * as balance from './clips/balance.mjs';
import * as heat from './clips/heat.mjs';
import * as metals from './clips/metals.mjs';
import * as sky from './clips/sky.mjs';
import * as brake from './clips/brake.mjs';

const clips = { race, rings, balance, heat, metals, sky, brake };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'pi', clips, txt: TXT });
