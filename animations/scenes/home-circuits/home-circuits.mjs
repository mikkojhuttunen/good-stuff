// home-circuits: electricity at home. Overload, heat in a cord, short circuit, the current through a person, the residual-current device, a LED and a charger.
// The right quarter of the page is for Miniman (option character: 'none' leaves it out). The figure comes from animations/placeholders; without that folder the column stays empty.
import { makeScene, wrapCaption } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import { CHARACTERS, PLACE } from './characters.mjs';
import * as overload from './clips/overload.mjs';
import * as heat from './clips/heat.mjs';
import * as short from './clips/short.mjs';
import * as body from './clips/body.mjs';
import * as rcd from './clips/rcd.mjs';
import * as led from './clips/led.mjs';
import * as charger from './clips/charger.mjs';

const FIGURE = await import('../../placeholders/placeholder.mjs').catch(() => null);
const raw = { overload, heat, short, body, rcd, led, charger };
// A caption appears just before the picture reaches its moment, never before the event.
export const stage = (keys, s) => { let i = 0; while (i + 1 < keys.length && s >= keys[i + 1] - 1.2) i++; return i; };
function character(e, name, i) {
  const { cues, character: who } = CHARACTERS[name]; let n = i; while (n > 0 && cues[n].kind === 'hold') n--;
  const c = cues[n], { at, unit } = PLACE, q = c.target_cm; e.add(FIGURE.placeholderSvg({ pose: c.kind, side: c.side, character: who, x: at[0] * 120 * e.k, y: (9 - at[1]) * 120 * e.k, height: 2.5 * unit * 120 * e.k, target: q && [q[0] * 120 * e.k, (9 - q[1]) * 120 * e.k] }));
}
const clips = Object.fromEntries(Object.entries(raw).map(([name, c]) => [name, { ...c, draw(e) {
  const counts = c.draw(e), step = Number.isInteger(e.o.key), i = step ? Math.min(e.o.key, c.keys.length - 1) : stage(c.keys, e.s);
  if (FIGURE && e.o.character !== 'none') character(e, name, i);
  if (!step) wrapCaption(e.T.keys[name][i]).forEach((ln, j) => e.W(120, 1018 + j * 38, ln, 34, e.P.ink));
  return { ...counts, stage: i };
} }]));
export const SPEC = Object.fromEntries(Object.entries(raw).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'hc', clips, txt: TXT });
