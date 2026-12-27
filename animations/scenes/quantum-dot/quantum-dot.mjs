// quantum-dot: why does a small dot glow blue? Bottles of dots, an electron in a box, squeezing the box, colour, a screen, a cell under a microscope, finds that draw an orbital, and shapes of orbitals.
import { makeScene } from '../../engine/scene-kit.mjs';
import { withCharacter } from '../../engine/story.mjs';
import { TXT } from './text.mjs';
import { CHARACTERS } from './characters.mjs';
import * as dots from './clips/dots.mjs';
import * as box from './clips/box.mjs';
import * as squeeze from './clips/squeeze.mjs';
import * as colour from './clips/colour.mjs';
import * as orbital from './clips/orbital.mjs';
import * as screen from './clips/screen.mjs';
import * as microscope from './clips/microscope.mjs';
import * as shapes from './clips/shapes.mjs';

const clips = { dots, box, squeeze, colour, screen, microscope, orbital, shapes };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'qd', clips: withCharacter(clips, CHARACTERS), txt: TXT });
