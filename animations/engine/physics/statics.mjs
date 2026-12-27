// physics/statics: moments and balance. SI units, moments positive counterclockwise.
//   moment(F, r, angle)        F r sin(angle); angle between the arm and the force, in degrees
//   balanceAt(w1, d1, w2)      distance at which w2 balances w1 at the distance d1
//   supports(loads, L)         forces of two supports at 0 and L under the loads [{ x, w }]; below 0: the plank would lift off
//   tipAngle(track, height)    slope in degrees at which a load tips: the centre of mass is above the lower wheel
//   muscle(...)                force of the biceps for a forearm held level
//   overhang(n), booksFor(q)   how far a pile of n equal books reaches over the edge of a table (in book lengths), and how many are needed for q
export const G = 9.81, RAD = Math.PI / 180;
export const moment = (F, r, angle = 90) => F * r * Math.sin(angle * RAD), balanceAt = (w1, d1, w2) => (w1 * d1) / w2;
export const supports = (loads, L) => { const b = loads.reduce((s, q) => s + q.w * q.x, 0) / L; return [loads.reduce((s, q) => s + q.w, 0) - b, b]; };
export const PLANK = { L: 4, total: 5, mass: 20, person: 70 }, plankForces = x => supports([{ x: PLANK.total / 2, w: PLANK.mass * G }, { x, w: PLANK.person * G }], PLANK.L);
export const plankLimit = () => PLANK.L + (PLANK.mass * (PLANK.L - PLANK.total / 2)) / PLANK.person;            // where the person makes the plank tip
export const JACK = { load: 3500, short: 0.2, long: 2 }, handForce = (j = JACK) => (j.load * j.short) / j.long;
export const tipAngle = (track, height) => Math.atan(track / 2 / height) / RAD;
export const ARM = { load: 5, reach: 0.35, forearm: 1.5, middle: 0.15, tendon: 0.04 }, muscle = (a = ARM) => ((a.load * a.reach + a.forearm * a.middle) * G) / a.tendon, joint = (a = ARM) => muscle(a) - (a.load + a.forearm) * G;
export const overhang = n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / (2 * k); return s; }, booksFor = q => { let n = 0, s = 0; while (s < q) s += 1 / (2 * ++n); return n; };
