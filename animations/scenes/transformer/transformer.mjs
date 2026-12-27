// transformer: how it works, turns and voltage, power, losses of a line, the Finnish grid, sheets of iron, and the best voltage.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as how from './clips/how.mjs';
import * as turns from './clips/turns.mjs';
import * as power from './clips/power.mjs';
import * as loss from './clips/loss.mjs';
import * as chain from './clips/chain.mjs';
import * as sheets from './clips/sheets.mjs';
import * as optimum from './clips/optimum.mjs';

const clips = { how, turns, power, loss, chain, sheets, optimum };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'tr', clips, txt: TXT });
