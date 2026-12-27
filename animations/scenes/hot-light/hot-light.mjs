// hot-light: the light of hot bodies. An iron bar, the peak, the fourth power, a filament lamp, a person in a thermal camera, stars, and why quanta were needed.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as bar from './clips/bar.mjs';
import * as peak from './clips/peak.mjs';
import * as power from './clips/power.mjs';
import * as lamp from './clips/lamp.mjs';
import * as camera from './clips/camera.mjs';
import * as stars from './clips/stars.mjs';
import * as quanta from './clips/quanta.mjs';

const clips = { bar, peak, power, lamp, camera, stars, quanta };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'hl', clips, txt: TXT });
