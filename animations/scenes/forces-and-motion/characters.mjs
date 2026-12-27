// Cue list of the character: one cue per key moment, at most two gestures in a clip ("hold" keeps the last one).
// The same list is in beamer/characters.json (a test compares them). Page centimetres on a 16 x 9 cm slide, origin lower left; 1 cm = 120 px in the video.
export const PLACE = { at: [14, 0.55], unit: 1.3 };
const H = { kind: 'hold' }, point = (x, y) => ({ kind: 'point', side: 'l', target_cm: [+(x / 120).toFixed(2), +((1080 - y) / 120).toFixed(2)] }), mini = (...cues) => ({ character: 'miniman', ...PLACE, cues });
export const CHARACTERS = {
  push: mini({ kind: 'wonder' }, H, { kind: 'surprise' }, H, H),
  forces: mini({ kind: 'think' }, H, H, point(980, 530), H),
  mass: mini({ kind: 'predict' }, H, point(1150, 320), H, H),
  friction: mini({ kind: 'wonder' }, H, H, { kind: 'surprise' }, H),
  pair: mini({ kind: 'think' }, H, H, point(1290, 735), H),
  brake: mini({ kind: 'predict' }, H, { kind: 'surprise' }, H, H),
  fall: mini({ kind: 'wonder' }, H, H, point(1340, 425), H),
};
