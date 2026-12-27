// ball-board: where a falling ball ends, why many balls are predictable, how the spread grows, and how exact a poll is.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as paths from './clips/paths.mjs';
import * as many from './clips/many.mjs';
import * as spread from './clips/spread.mjs';
import * as poll from './clips/poll.mjs';

const clips = { paths, many, spread, poll };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'bb', clips, txt: TXT });
