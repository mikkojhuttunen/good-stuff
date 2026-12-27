// One spring and one mass for the whole scene: 20 N/m, 0.5 kg, 10 cm. A round takes 0.99 s.
import { period, steps, swing, small } from '../../engine/physics/oscillation.mjs';
import { integrate, pendulum } from '../../engine/physics/ode.mjs';
export const Q = { m: 0.5, k: 20, A: 0.1 }, T1 = period(Q), HALF = { ...Q, A: 0.05 };
export const ROWS = [{ m: 0.5, k: 20, A: 0.06 }, { m: 2, k: 20, A: 0.06 }, { m: 0.5, k: 80, A: 0.06 }];
export const DRAG = { ...Q, b: 0.2 }, RUN = steps(DRAG, { tEnd: 9 }), run = t => RUN[Math.max(0, Math.min(RUN.length - 1, Math.round(t * 1000)))];
export const L = 1, SMALL = Math.PI / 18, LARGE = Math.PI / 2, TS = swing(L, SMALL), TL = swing(L, LARGE), T0 = small(L);
export const SWINGS = [SMALL, LARGE].map(a => integrate(pendulum({ L }), [a, 0], { tEnd: 9 }));
