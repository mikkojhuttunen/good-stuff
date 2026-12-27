// heat: a few heat capacities joined by conductances, for kitchens and similar. Temperatures in °C, energy in J. Pure; no drawing.
//   network({ C: [J/K], links: [[i, j, W/K]], loss: [W/K], room, power(t, T) -> [W] })   run({ T0, tEnd, dt, stop }) -> { at(t), tEnd }
//        at(t): { T: [...], stored: [...], lost, given }   (energies since the start; given = sum of stored and lost)
//   hob({ kind: 'plate' | 'induction', P, litres, off })   a pot of water on a hob, run until `off` (s) or until the water boils
//   waterEnergy(litres, dT), skinDepth({ rho, mu, f }), surfaceResistance({ rho, mu, f })
export const CW = 4186, MU0 = 4e-7 * Math.PI;
export const waterEnergy = (litres, dT) => CW * litres * dT, skinDepth = ({ rho, mu = 1, f }) => Math.sqrt(rho / (Math.PI * f * mu * MU0)), surfaceResistance = ({ rho, mu = 1, f }) => Math.sqrt(Math.PI * f * mu * MU0 * rho);
export function network({ C, links = [], loss = C.map(() => 0), room = 20, power }) {
  const flow = (t, T) => { const q = [...power(t, T)]; const extra = q.length > C.length ? q.pop() : 0; for (const [i, j, g] of links) { const w = g * (T[i] - T[j]); q[i] -= w; q[j] += w; } const out = T.map((x, i) => loss[i] * (x - room)); return { d: q.map((w, i) => (w - out[i]) / C[i]), lost: out.reduce((a, b) => a + b, extra) }; };
  return { run({ T0, tEnd, dt = 0.5, stop = () => false }) {
    const S = [{ T: T0, lost: 0 }]; let T = T0, lost = 0, n = 0;
    while (n * dt < tEnd - 1e-9) { const t = n * dt, a = flow(t, T), m = flow(t + dt / 2, T.map((x, i) => x + (a.d[i] * dt) / 2)); T = T.map((x, i) => x + m.d[i] * dt); lost += m.lost * dt; S.push({ T, lost }); n++; if (stop(T, n * dt)) break; }
    const end = n * dt, at = t => { const u = Math.max(0, Math.min(end, t)) / dt, i = Math.min(n - 1, Math.floor(u)), f = u - i, mix = (x, y) => x + (y - x) * f, V = S[i].T.map((x, j) => mix(x, S[i + 1].T[j])), stored = V.map((x, j) => C[j] * (x - T0[j])), out = mix(S[i].lost, S[i + 1].lost); return { T: V, stored, lost: out, given: stored.reduce((p, q) => p + q, out) }; };
    return { at, tEnd: end };
  } };
}
// Rounded values for a steel pot and an iron hot plate. An induction hob loses a tenth in its coil and electronics; the rest is born in the pot.
export const KITCHEN = { plate: 500, pot: 500, contact: 15, wall: 160, room: 20, loss: { plate: 0.5, pot: 0.5, water: 0.4 }, coil: 0.1 };
export function hob({ kind, P, litres = 1.5, off = Infinity, tEnd = 3600, boil = true, K = KITCHEN }) {
  const ind = kind === 'induction', C = [K.plate, K.pot, CW * litres], n = network({ C, links: [[0, 1, ind ? 1.5 : K.contact], [1, 2, K.wall]], loss: [ind ? 0.3 : K.loss.plate, K.loss.pot, K.loss.water], room: K.room, power: t => (t >= off ? [0, 0, 0, 0] : ind ? [0, P * (1 - K.coil), 0, P * K.coil] : [P, 0, 0, 0]) });
  return n.run({ T0: [K.room, K.room, K.room], tEnd, dt: 0.5, stop: T => boil && T[2] >= 100 });
}
