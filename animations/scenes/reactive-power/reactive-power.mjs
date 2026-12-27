// reactive-power: what coils and capacitors do to the current, why reactive power sets the voltage, and how the grid is kept at 50 Hz.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as elements from './clips/elements.mjs';
import * as swing from './clips/swing.mjs';
import * as triangle from './clips/triangle.mjs';
import * as voltage from './clips/voltage.mjs';
import * as phases from './clips/phases.mjs';
import * as balance from './clips/balance.mjs';
import * as limits from './clips/limits.mjs';

const clips = { elements, swing, triangle, voltage, phases, balance, limits };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'rp', clips, txt: TXT });
