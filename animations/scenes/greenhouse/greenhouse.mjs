// greenhouse: why the Earth is not a ball of ice: energy balance, two spectra, a bending molecule, one layer of air, more carbon dioxide.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as balance from './clips/balance.mjs';
import * as spectra from './clips/spectra.mjs';
import * as molecule from './clips/molecule.mjs';
import * as layer from './clips/layer.mjs';
import * as more from './clips/more.mjs';
import * as doubling from './clips/doubling.mjs';

const clips = { balance, spectra, molecule, layer, more, doubling };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'gh', clips, txt: TXT });
