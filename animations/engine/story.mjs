// story: parts that school-level scenes with a character share: answers to choose from, a clock with pauses, captions in the video, and the character's column.
//   choices(e, share, list, x, y)     answers A, B, C
//   clock(s, [[from, to, a, b], ...]) a value that runs in pieces and waits between them
//   stage(keys, s)                    number of the key moment that a caption belongs to: it appears 1.2 s before the picture is ready, never before the event starts
//   withCharacter(clips, cues)        clip modules with the character of their cue list and with their captions in the video
//   mini(...cues), point(x, y), hold  cue lists in the format of placeholders/characters.json (page centimetres, 16 x 9 cm, 1 cm = 120 px)
// The figure is the frozen placeholder of animations/placeholders. Without that folder its column stays empty. Option character: 'none' leaves it out.
import { say, faded } from './pair.mjs';
import { wrapCaption } from './scene-kit.mjs';
const FIGURE = await import('../placeholders/placeholder.mjs').catch(() => null);
export const PLACE = { at: [14, 0.55], unit: 1.3 }, RIGHT = 1440;   // content stays left of RIGHT
export const hold = { kind: 'hold' }, point = (x, y) => ({ kind: 'point', side: 'l', target_cm: [+(x / 120).toFixed(2), +((1080 - y) / 120).toFixed(2)] });
export const mini = (...cues) => ({ character: 'miniman', ...PLACE, cues });
export const choices = (e, share, list, x = 420, y = 700) => faded(e, share, () => list.forEach((s, i) => { say(e, x, y + 64 * i, 'ABC'[i], 44, e.P.main, 'start'); say(e, x + 56, y + 64 * i, s, 36, e.P.ink, 'start'); }));
export const clock = (s, list) => { let v = list[0][2]; for (const [a, b, p, q] of list) if (s >= a) v = p + (q - p) * Math.min(1, (s - a) / (b - a)); return v; };
export const stage = (keys, s) => { let i = 0; while (i + 1 < keys.length && s >= keys[i + 1] - 1.2) i++; return i; };
function figure(e, { cues, character, at, unit }, i) {
  let n = i; while (n > 0 && cues[n].kind === 'hold') n--;
  const c = cues[n], q = c.target_cm, cm = 120 * e.k; e.add(FIGURE.placeholderSvg({ pose: c.kind, side: c.side, character, x: at[0] * cm, y: (9 - at[1]) * cm, height: 2.5 * unit * cm, target: q && [q[0] * cm, (9 - q[1]) * cm] }));
}
export const withCharacter = (clips, cues) => Object.fromEntries(Object.entries(clips).map(([name, c]) => [name, { ...c, draw(e) {
  const counts = c.draw(e), step = Number.isInteger(e.o.key), i = step ? Math.min(e.o.key, c.keys.length - 1) : stage(c.keys, e.s);
  if (FIGURE && e.o.character !== 'none') figure(e, cues[name], i);
  if (!step) wrapCaption(e.T.keys[name][i]).forEach((ln, j) => e.W(120, 1018 + j * 38, ln, 34, e.P.ink));
  return { ...counts, stage: i };
} }]));
