// driving: how far and how fast an electric car goes. Energy in kWh, distance in km, consumption in kWh per 100 km. Pure; no drawing.
//   distance(E, c)                    range with the energy E and the consumption c
//   chargeHours(E, P)                 time to put in E with the mean power P (kW)
//   kmPerHour(P, c)                   kilometres of driving gained in an hour of charging
//   forces({ v, m, crr, cda, rho })   steady speed v (m/s) on a level road: { roll, drag } in N
//   steady({ kmh, ...car })           consumption at a steady speed and its parts { roll, drag, other, total }; eta: battery to wheel, aux: other power (kW)
export const G = 9.81;
export const distance = (E, c) => (100 * E) / c, chargeHours = (E, P) => E / P, kmPerHour = (P, c) => (100 * P) / c;
export const forces = ({ v, m, crr, cda, rho = 1.2 }) => ({ roll: crr * m * G, drag: 0.5 * rho * cda * v * v });
export function steady({ kmh, eta, aux, ...car }) { const f = forces({ v: kmh / 3.6, ...car }), per = F => (F / eta) * (1e5 / 3.6e6), roll = per(f.roll), drag = per(f.drag), other = (100 * aux) / kmh; return { roll, drag, other, total: roll + drag + other }; }
// journey({ E, c, D, P, v, low, high })   a long drive with charging stops: drive at v (km/h) down to the share `low`, charge with P (kW)
//   to `high`, at the last stop only as much as is needed to arrive with `low`. { stops, minutes, hours, at(t), path(t) }, t in hours
export function journey({ E, c, D, P, v, low = 0.1, high = 0.8, start = 1 }) {
  const per = c / 100 / E, legs = []; let km = 0, s = start, t = 0;
  while (legs.length < 200) {
    const d = Math.min(D - km, (s - low) / per); legs.push({ t0: t, t1: t + d / v, km0: km, km1: km + d, s0: s, s1: s - d * per }); t += d / v; km += d; s -= d * per; if (km >= D - 1e-9) break;
    const to = Math.min(high, low + (D - km) * per), h = ((to - s) * E) / P; legs.push({ t0: t, t1: t + h, km0: km, km1: km, s0: s, s1: to, charging: true }); t += h; s = to;
  }
  const at = q => { const x = Math.max(0, Math.min(t, q)), i = Math.max(0, legs.findIndex(l => x <= l.t1 + 1e-12)), l = legs[i], u = l.t1 > l.t0 ? (x - l.t0) / (l.t1 - l.t0) : 1, before = legs.slice(0, i).filter(a => a.charging); return { km: l.km0 + (l.km1 - l.km0) * u, s: l.s0 + (l.s1 - l.s0) * u, charging: !!l.charging && x > l.t0, stops: before.length + (l.charging ? 1 : 0), min: 60 * (before.reduce((a, b) => a + b.t1 - b.t0, 0) + (l.charging ? x - l.t0 : 0)) }; };
  const ch = legs.filter(l => l.charging); return { stops: ch.length, minutes: 60 * ch.reduce((a, b) => a + b.t1 - b.t0, 0), hours: t, at, path: q => [{ km: 0, s: start }, ...legs.filter(l => l.t1 < q).map(l => ({ km: l.km1, s: l.s1 })), at(q)] };
}
