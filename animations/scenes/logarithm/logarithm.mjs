// logarithm: a line with equal factors, products as sums of lengths, and the mirror image of the exponential function (mathematics half of the decibel scene).
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as scale from './clips/scale.mjs';
import * as product from './clips/product.mjs';
import * as curve from './clips/curve.mjs';
import * as guess from './clips/guess.mjs';

const clips = { scale, product, curve, guess };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'lo', clips, txt: TXT });
