// spring-energy: a weight on a spring draws its graph; force, energy, what the period depends on, drag, and why so many things swing alike.
import { makeScene } from '../../engine/scene-kit.mjs';
import { TXT } from './text.mjs';
import * as graph from './clips/graph.mjs';
import * as force from './clips/force.mjs';
import * as energy from './clips/energy.mjs';
import * as amplitude from './clips/amplitude.mjs';
import * as mass from './clips/mass.mjs';
import * as damped from './clips/damped.mjs';
import * as general from './clips/general.mjs';

const clips = { graph, force, energy, amplitude, mass, damped, general };
export const SPEC = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, c.spec]));
export const { DEFAULTS, CLIPS, duration, frame, keyCount } = makeScene({ uid: 'se', clips, txt: TXT });
