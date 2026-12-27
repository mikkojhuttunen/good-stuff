// Cue list of the character: one cue per key moment, at most two gestures in a clip.
import { mini, point, hold } from '../../engine/story.mjs';
export const CHARACTERS = {
  inside: mini({ kind: 'wonder' }, hold, hold, point(1350, 520), hold),
  charge: mini({ kind: 'predict' }, hold, point(1290, 600), hold, hold),
  beta: mini({ kind: 'wonder' }, hold, hold, point(900, 840), hold),
  neutrino: mini({ kind: 'predict' }, hold, hold, point(800, 800), hold),
  pet: mini({ kind: 'wonder' }, hold, hold, point(1200, 640), hold),
  mass: mini({ kind: 'predict' }, { kind: 'surprise' }, hold, hold, hold),
  model: mini({ kind: 'think' }, hold, hold, hold, point(1380, 700)),
  pull: mini({ kind: 'wonder' }, hold, hold, { kind: 'surprise' }, hold),
};
