// heat-plant: from fire to electricity, why heat does not turn whole into work, the Carnot limit, district heat, heat pumps, heat stores, and the limit of an engine in a hurry.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as plant from './clips/plant.mjs';
import * as disorder from './clips/disorder.mjs';
import * as carnot from './clips/carnot.mjs';
import * as district from './clips/district.mjs';
import * as pump from './clips/pump.mjs';
import * as store from './clips/store.mjs';
import * as hurry from './clips/hurry.mjs';

const clips = { plant, disorder, carnot, district, pump, store, hurry };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'hp', clips, txt: TXT });
