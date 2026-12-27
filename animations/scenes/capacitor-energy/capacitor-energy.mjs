// capacitor-energy: the energy of a capacitor as the area under a line, where half of it goes, and what the same area means elsewhere.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as carry from './clips/carry.mjs';
import * as area from './clips/area.mjs';
import * as double from './clips/double.mjs';
import * as half from './clips/half.mjs';
import * as flash from './clips/flash.mjs';
import * as general from './clips/general.mjs';
import * as field from './clips/field.mjs';

const clips = { carry, area, double, half, flash, general, field };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ce', clips, txt: TXT });
