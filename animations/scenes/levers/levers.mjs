// levers: moment and balance. A seesaw, a car on a lever, a wrench, a plank on two supports, a load that tips, the forearm and a pile of books.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as seesaw from './clips/seesaw.mjs';
import * as car from './clips/car.mjs';
import * as wrench from './clips/wrench.mjs';
import * as plank from './clips/plank.mjs';
import * as tip from './clips/tip.mjs';
import * as arm from './clips/arm.mjs';
import * as books from './clips/books.mjs';

const clips = { seesaw, car, wrench, plank, tip, arm, books };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'le', clips, txt: TXT });
