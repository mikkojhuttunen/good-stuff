// decibels: sounds on a logarithmic scale, two sources, distance, safe listening time, and two tones with a phase difference.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as ladder from './clips/ladder.mjs';
import * as sources from './clips/sources.mjs';
import * as distance from './clips/distance.mjs';
import * as listening from './clips/listening.mjs';
import * as phase from './clips/phase.mjs';

const clips = { ladder, sources, distance, listening, phase };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'db', clips, txt: TXT });
