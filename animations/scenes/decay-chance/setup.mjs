// A hundred nuclei; a sample that gives on average 25 pulses in ten seconds; a bone with a quarter of its carbon-14 left.
import { rng } from '../../engine/physics/chance.mjs';
import { decayTimes, countAlive } from '../../engine/physics/decay.mjs';
export const N0 = 100, RUNS = Array.from({ length: 13 }, (_, i) => decayTimes(N0, Math.LN2, rng(300 + i))), alive = (run, t) => countAlive(RUNS[run], t), RATE = 2.5, MEAN = 25, SHARE = 0.25, MODERN = 0.01;
