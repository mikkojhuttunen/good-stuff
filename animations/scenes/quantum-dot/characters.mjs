// Cue list of the character: one cue per key moment, at most two gestures in a clip.
import { mini, point, hold } from '../../engine/story.mjs';
export const CHARACTERS = {
  dots: mini({ kind: 'wonder' }, hold, hold, hold, point(900, 885)),
  box: mini({ kind: 'think' }, hold, hold, hold, point(1430, 610)),
  squeeze: mini({ kind: 'predict' }, hold, hold, point(1330, 640), hold),
  colour: mini({ kind: 'predict' }, hold, hold, hold, point(1250, 560)),
  orbital: mini({ kind: 'wonder' }, hold, hold, { kind: 'surprise' }, hold),
  screen: mini({ kind: 'think' }, hold, point(1390, 520), hold, hold),
  microscope: mini({ kind: 'think' }, hold, hold, point(1400, 720), hold),
  shapes: mini({ kind: 'wonder' }, hold, hold, hold, point(1420, 890)),
};
