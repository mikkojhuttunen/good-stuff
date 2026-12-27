// solar-cell: one photon and one electron, the layer that sorts the charges, what is lost of sunlight, the best voltage, direct current turned into alternating, a roof in Helsinki, and two layers.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as photon from './clips/photon.mjs';
import * as junction from './clips/junction.mjs';
import * as spectrum from './clips/spectrum.mjs';
import * as power from './clips/power.mjs';
import * as inverter from './clips/inverter.mjs';
import * as roof from './clips/roof.mjs';
import * as tandem from './clips/tandem.mjs';

const clips = { photon, junction, spectrum, power, inverter, roof, tandem };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'sc', clips, txt: TXT });
