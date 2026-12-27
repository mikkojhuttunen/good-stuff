// quarks: what is matter made of? From atom to quark, charges in thirds, beta decay, the missing energy, a PET scan, where mass comes from, the standard model, and why no quark is ever alone.
import { makeScene } from '../../engine/scene-kit.mjs';
import { withCharacter } from '../../engine/story.mjs';
import { TXT } from './text.mjs';
import { CHARACTERS } from './characters.mjs';
import * as inside from './clips/inside.mjs';
import * as charge from './clips/charge.mjs';
import * as beta from './clips/beta.mjs';
import * as neutrino from './clips/neutrino.mjs';
import * as pet from './clips/pet.mjs';
import * as mass from './clips/mass.mjs';
import * as model from './clips/model.mjs';
import * as pull from './clips/pull.mjs';

const clips = { inside, charge, beta, neutrino, pet, mass, model, pull };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'qk', clips: withCharacter(clips, CHARACTERS), txt: TXT });
