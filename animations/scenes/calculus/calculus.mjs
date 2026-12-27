// calculus: the mathematics halves of the paired videos (derivative, integral, partial derivative, sine). No physics words here.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as derivative from './clips/derivative.mjs';
import * as slope from './clips/slope.mjs';
import * as integral from './clips/integral.mjs';
import * as accumulate from './clips/accumulate.mjs';
import * as partial from './clips/partial.mjs';
import * as circle from './clips/circle.mjs';
import * as price from './clips/price.mjs';
import * as rain from './clips/rain.mjs';
import * as daylight from './clips/daylight.mjs';

const clips = { derivative, slope, integral, accumulate, partial, circle, price, rain, daylight };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'ca', clips, txt: TXT });
