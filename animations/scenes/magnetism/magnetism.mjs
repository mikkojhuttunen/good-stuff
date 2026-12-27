// magnetism: where magnetism comes from. Compasses round a magnet and a wire, coils, iron, two wires, a motor and the atoms of iron.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as compass from './clips/compass.mjs';
import * as wire from './clips/wire.mjs';
import * as coil from './clips/coil.mjs';
import * as domains from './clips/domains.mjs';
import * as wires from './clips/wires.mjs';
import * as motor from './clips/motor.mjs';
import * as atoms from './clips/atoms.mjs';

const clips = { compass, wire, coil, domains, wires, motor, atoms };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'mg', clips, txt: TXT });
