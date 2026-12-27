// Cue list of the character: one cue per key moment, at most two gestures in a clip.
import { mini, point, hold } from '../../engine/story.mjs';
export const CHARACTERS = {
  sun: mini({ kind: 'wonder' }, hold, hold, point(1300, 640), hold),
  helium: mini({ kind: 'predict' }, hold, hold, point(560, 860), hold),
  curve: mini({ kind: 'think' }, point(1180, 440), hold, hold, hold),
  barrier: mini({ kind: 'wonder' }, hold, hold, hold, { kind: 'confusion' }),
  power: mini({ kind: 'predict' }, { kind: 'surprise' }, hold, hold, hold),
  plant: mini({ kind: 'think' }, hold, hold, hold, point(900, 870)),
  tunnel: mini({ kind: 'wonder' }, hold, hold, point(1230, 640), hold),
};
