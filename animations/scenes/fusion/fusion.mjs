// fusion: why does the Sun shine? Three candidates, missing mass, the binding energy curve, the electric hill, power in a cubic metre, a power plant, and tunnelling.
import { makeScene } from '../../engine/scene-kit.mjs';
import { withCharacter } from '../../engine/story.mjs';
import { TXT } from './text.mjs';
import { CHARACTERS } from './characters.mjs';
import * as sun from './clips/sun.mjs';
import * as helium from './clips/helium.mjs';
import * as curve from './clips/curve.mjs';
import * as barrier from './clips/barrier.mjs';
import * as power from './clips/power.mjs';
import * as plant from './clips/plant.mjs';
import * as tunnel from './clips/tunnel.mjs';

const clips = { sun, helium, curve, barrier, power, plant, tunnel };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'fu', clips: withCharacter(clips, CHARACTERS), txt: TXT });
