// cross-product: area, direction and, one step further, volume. The mathematics half of charged-particle.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as area from './clips/area.mjs';
import * as normal from './clips/normal.mjs';
import * as volume from './clips/volume.mjs';
import * as field from './clips/field.mjs';

const clips = { area, normal, volume, field };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'cp', clips, txt: TXT });
