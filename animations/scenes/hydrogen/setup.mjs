// Numbers shared by the clips. No drawing here.
import { jump, level, take, RY, HELIUM } from '../../engine/physics/photons.mjs';
export { jump, level, take, RY, HELIUM };
export const BALMER = [3, 4, 5, 6].map(n => ({ n, ...jump(n, 2) })), VIS = BALMER.map(q => q.nm);
export const TRY = [10.2, 11, 12.09, 15].map(E => ({ E, nm: 1239.84198 / E, ...take(E) }));   // photons sent to an atom in its ground state (eV)
export const SERIES = [1, 2, 3].map(low => ({ low, lines: [1, 2, 3, 4].map(d => ({ n: low + d, ...jump(low + d, low) })) }));
export const HEION = [[4, 3], ...[6, 7, 8, 9, 10, 11, 12, 13].map(n => [n, 4])].map(([a, b]) => ({ a, b, ...jump(a, b, 2) })).filter(q => q.nm > 400 && q.nm < 700);
