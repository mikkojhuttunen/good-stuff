// hydrogen: photons, energy levels and line spectra: one jump, the visible lines, absorption, a star, all series and helium.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as photon from './clips/photon.mjs';
import * as lines from './clips/lines.mjs';
import * as take from './clips/take.mjs';
import * as star from './clips/star.mjs';
import * as series from './clips/series.mjs';
import * as helium from './clips/helium.mjs';

const clips = { photon, lines, take, star, series, helium };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'hy', clips, txt: TXT });
