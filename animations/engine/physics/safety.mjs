// physics/safety: electricity at home. SI units unless given. Mains: 230 V (effective value).
//   currentOf(W)                  current of a device; LOADS, total(n): the first n devices on one extension cord
//   CORD, cordR, cordHeat(I)      resistance and heat of an extension cord (both conductors)
//   shortCurrent, wireTemp(t, I)  short circuit: current, and temperature of the copper when no heat gets out (the resistivity grows with it)
//   bodyCurrent(R)                current through a person at 230 V (at this voltage the skin gives way, so dry skin helps little); RCD: what a residual-current device allows
//   ledCurrent(U, R, Vf), ledResistor(U, I, Vf)   LED with a series resistor
//   rectified(t, kind)            one diode, a bridge of four, or a bridge with a capacitor (ripple)
export const U = 230, FUSE = 16, currentOf = W => W / U;
export const LOADS = [['kettle', 2000], ['toaster', 1000], ['heater', 1500]].map(([name, W]) => ({ name, W, I: W / U })), total = n => LOADS.slice(0, n).reduce((s, d) => s + d.I, 0);
export const COPPER = { rho: 1.75e-8, density: 8960, c: 385, alpha: 0.0039 }, CORD = { length: 25, area: 1.5e-6 }, cordR = (c = CORD) => (COPPER.rho * 2 * c.length) / c.area, cordHeat = (I, c = CORD) => I * I * cordR(c);
export const LOOP = 0.5, shortCurrent = (R = LOOP) => U / R, wireRate = (I, area = CORD.area) => ((I / area) ** 2 * COPPER.rho) / (COPPER.density * COPPER.c), wireTemp = (t, I, area) => 20 + Math.expm1(COPPER.alpha * wireRate(I, area) * t) / COPPER.alpha, timeTo = (T, I, area) => Math.log1p(COPPER.alpha * (T - 20)) / (COPPER.alpha * wireRate(I, area));
// A breaker or fuse of rated current In may carry HOLD x In for more than an hour; only TRIPS x In must cut within the hour.
export const HOLD = 1.13, TRIPS = 1.45;
export const BODY = { dry: 2e3, wet: 1e3 }, bodyCurrent = R => U / R, RCD = { trip: 0.03, time: 0.03 };
export const LED = { Vf: 2, want: 0.02, battery: 9 }, ledResistor = (V = LED.battery, I = LED.want, Vf = LED.Vf) => (V - Vf) / I, ledCurrent = (V, R, Vf = LED.Vf) => Math.max(0, (V - Vf) / R);
export const CHARGER = { peak: 10, f: 50, drop: 0.7, C: 2.2e-3, I: 0.5 }, wave = (t, c = CHARGER) => c.peak * Math.sin(2 * Math.PI * c.f * t);
export function rectified(t, kind, c = CHARGER) {
  const one = Math.max(0, wave(t, c) - c.drop), four = Math.max(0, Math.abs(wave(t, c)) - 2 * c.drop); if (kind === 'one') return one; if (kind === 'four') return four;
  const top = c.peak - 2 * c.drop, T = 1 / c.f / 2, last = Math.floor((t - T / 2) / T) * T + T / 2; return Math.max(four, last < 0 ? 0 : top - (c.I * (t - last)) / c.C);
}
