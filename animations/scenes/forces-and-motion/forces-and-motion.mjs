// forces-and-motion: what happens when the push ends? Newton's laws, friction, stopping distance and falling through air.
// Right quarter of the page: a frozen placeholder for Miniman (option character: 'none' leaves it out). Option bare: 1 leaves out title and caption for slides that write their own.
import { makeScene, wrapCaption } from '../../engine/scene-kit.mjs';
import { placeholderSvg } from '../../placeholders/placeholder.mjs';
import { TXT } from './text.mjs';
import { CHARACTERS, PLACE } from './characters.mjs';
import * as push from './clips/push.mjs';
import * as forces from './clips/forces.mjs';
import * as mass from './clips/mass.mjs';
import * as friction from './clips/friction.mjs';
import * as pair from './clips/pair.mjs';
import * as brake from './clips/brake.mjs';
import * as fall from './clips/fall.mjs';

const raw = { push, forces, mass, friction, pair, brake, fall };
// The key moment that the time s belongs to: a caption appears just before the picture reaches its moment, never before the event.
export const stage = (keys, s) => { let i = 0; while (i + 1 < keys.length && s >= keys[i + 1] - 1.2) i++; return i; };
function character(e, name, i) {
  const { cues, character: who } = CHARACTERS[name]; let n = i; while (n > 0 && cues[n].kind === 'hold') n--;
  const c = cues[n], { at, unit } = PLACE, q = c.target_cm; e.add(placeholderSvg({ pose: c.kind, side: c.side, character: who, x: at[0] * 120 * e.k, y: (9 - at[1]) * 120 * e.k, height: 2.5 * unit * 120 * e.k, target: q && [q[0] * 120 * e.k, (9 - q[1]) * 120 * e.k] }));
}
const clips = Object.fromEntries(Object.entries(raw).map(([name, c]) => [name, { ...c, draw(e) {
  const counts = c.draw(e), step = Number.isInteger(e.o.key), i = step ? Math.min(e.o.key, c.keys.length - 1) : stage(c.keys, e.s);
  if (e.o.character !== 'none') character(e, name, i);
  if (!step && !e.o.bare) wrapCaption(e.T.keys[name][i]).forEach((ln, j) => e.W(120, 1018 + j * 38, ln, 34, e.P.ink));
  return { ...counts, stage: i };
} }]));
export const SPEC = Object.fromEntries(Object.entries(raw).map(([n, c]) => [n, c.spec]));
const full = makeScene({ uid: 'fm', clips, txt: TXT }), strip = Object.fromEntries(Object.entries(TXT).map(([l, t]) => [l, { ...t, keys: {}, titles: Object.fromEntries(Object.keys(t.titles).map(n => [n, ['', '']])) }])), bare = makeScene({ uid: 'fm', clips, txt: strip });
export const { DEFAULTS, CLIPS, duration, keyCount } = full;
export const frame = (o = {}) => (o.bare ? bare : full).frame(o);
