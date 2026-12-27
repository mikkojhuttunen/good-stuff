// battery: how a lithium-ion cell works, why its voltage drops under load, how it is charged and how cells make a pack.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as discharge from './clips/discharge.mjs';
import * as voltage from './clips/voltage.mjs';
import * as load from './clips/load.mjs';
import * as charging from './clips/charging.mjs';
import * as pack from './clips/pack.mjs';
import * as old from './clips/old.mjs';

const clips = { discharge, voltage, load, charging, pack, old };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ba', clips, txt: TXT });
