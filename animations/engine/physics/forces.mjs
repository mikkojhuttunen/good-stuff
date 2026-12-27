// physics/forces: Newton's laws with simple numbers. SI units, g = 9.81 m/s2.
//   coast(t, { v, push, mu })     a block is pushed evenly to the speed v in `push` seconds, then left alone; returns { x, v, pushing, stopped }
//   frictionAt(pull, block)       friction on a block at rest or sliding: as large as the pull up to the limit, smaller once it slides
//   shove(F, t, m)                speed after an even force; braking(v, mu): stopping distance from the speed v
//   fall(t, { m, k })             speed and distance of a body that falls through air with drag k v2; limit(...): its final speed
export const G = 9.81, BLOCK = { m: 2, still: 0.3, slide: 0.2 };
export function coast(t, { v = 3, push = 1, mu = 0 } = {}) {
  const a = v / push; if (t <= push) { const u = Math.max(0, t); return { x: (a * u * u) / 2, v: a * u, pushing: t > 0, stopped: false }; }
  const b = mu * G, T = b > 0 ? v / b : Infinity, u = Math.min(t - push, T); return { x: (v * push) / 2 + v * u - (b * u * u) / 2, v: v - b * u, pushing: false, stopped: u >= T };
}
export const slideForce = (b = BLOCK) => b.slide * b.m * G, stillLimit = (b = BLOCK) => b.still * b.m * G;
export const frictionAt = (pull, b = BLOCK) => (pull <= stillLimit(b) ? pull : slideForce(b));
export const shove = (F, t, m) => (F * t) / m, braking = (v, mu) => (v * v) / (2 * mu * G);
export const JUMP = { m: 80, k: 0.25 }, limit = ({ m, k } = JUMP) => Math.sqrt((m * G) / k);
export function fall(t, b = JUMP) { const w = limit(b), T = w / G; return { v: w * Math.tanh(t / T), x: w * T * Math.log(Math.cosh(t / T)) }; }
