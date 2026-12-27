// Cue list of the character: one cue per key moment, at most two gestures in a clip ("hold" keeps the last one).
// Page centimetres on a 16 x 9 cm slide, origin lower left; 1 cm = 120 px in the video. Format of placeholders/characters.json.
export const PLACE = { at: [14, 0.55], unit: 1.3 };
const H = { kind: 'hold' }, point = (x, y) => ({ kind: 'point', side: 'l', target_cm: [+(x / 120).toFixed(2), +((1080 - y) / 120).toFixed(2)] }), mini = (...cues) => ({ character: 'miniman', ...PLACE, cues });
export const CHARACTERS = {
  overload: mini({ kind: 'wonder' }, H, H, point(1205, 380), H),
  heat: mini({ kind: 'predict' }, H, point(1290, 500), H, H),
  short: mini({ kind: 'surprise' }, H, H, H, point(1200, 720)),
  body: mini({ kind: 'wonder' }, H, H, point(1190, 470), H),
  rcd: mini({ kind: 'think' }, H, H, H, { kind: 'satisfaction' }),
  led: mini({ kind: 'predict' }, H, H, point(1270, 640), H),
  charger: mini({ kind: 'wonder' }, H, H, point(1390, 780), H),
};
