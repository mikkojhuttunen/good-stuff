// orbits: gravity as an equation of motion, solved step by step, and the exact two-body answers to check it against. Pure; no drawing.
//   pull(x, sources)                       acceleration at x: sum of -GM r / r^3 over the sources [{ gm, x }]
//   step({ x, v }, acc, dt)                one step as on the slides: v <- v + a dt, then x <- x + v dt with the new v (semi-implicit Euler)
//   fly({ x, v, acc, dt, tEnd, every, stop }) -> { at(t), tEnd, hit }    acc(x, t); states kept every `every` steps
//   circular(gm, r) speed, turn(gm, a) period, speedAt(gm, a, r)         circle, Kepler's third law, vis-viva
//   ellipse(gm, a, e, t) -> [x, y]         exact place on an ellipse, Sun at the origin, nearest point at t = 0 on the +x axis (Kepler's equation)
// Units are the caller's: SI for satellites, AU and years for planets (GM of the Sun = 4 pi^2).
export const EARTH = { gm: 3.986004e14, r: 6.371e6, day: 86164.1 }, SUN = 4 * Math.PI ** 2, JUPITER = 1 / 1047.35, KMS = 4.74047;   // KMS: one AU per year in km/s
export const pull = (x, sources) => sources.reduce((s, q) => { const dx = x[0] - q.x[0], dy = x[1] - q.x[1], r3 = Math.hypot(dx, dy) ** 3; return [s[0] - (q.gm * dx) / r3, s[1] - (q.gm * dy) / r3]; }, [0, 0]);
export const step = ({ x, v }, a, dt) => { const w = [v[0] + a[0] * dt, v[1] + a[1] * dt]; return { x: [x[0] + w[0] * dt, x[1] + w[1] * dt], v: w }; };
export function fly({ x, v, acc, dt, tEnd, every = 1, stop = () => false }) {
  let q = { x, v }, hit = false; const S = [q], n = Math.round(tEnd / dt); for (let i = 0; i < n; i++) { q = step(q, acc(q.x, i * dt), dt); if ((i + 1) % every === 0) S.push(q); if (stop(q.x)) { if ((i + 1) % every) S.push(q); hit = true; break; } }
  const h = dt * every, end = (S.length - 1) * h; return { tEnd: end, hit, list: S, at: t => { const u = Math.max(0, Math.min(S.length - 1, t / h)), i = Math.min(S.length - 2, Math.floor(u)), f = u - i, m = (a, b) => a.map((p, j) => p + (b[j] - p) * f); return S.length < 2 ? S[0] : { x: m(S[i].x, S[i + 1].x), v: m(S[i].v, S[i + 1].v) }; } };
}
export const circular = (gm, r) => Math.sqrt(gm / r), turn = (gm, a) => 2 * Math.PI * Math.sqrt(a ** 3 / gm), radiusFor = (gm, T) => Math.cbrt((gm * T * T) / (4 * Math.PI ** 2)), speedAt = (gm, a, r) => Math.sqrt(gm * (2 / r - 1 / a));
export function ellipse(gm, a, e, t) { const M = (2 * Math.PI * t) / turn(gm, a); let E = M; for (let i = 0; i < 50; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return [a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E)]; }
export const swept = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += (pts[i - 1][0] * pts[i][1] - pts[i][0] * pts[i - 1][1]) / 2; return Math.abs(s); };   // area of the sector from the Sun
export const PLANETS = [['mercury', 0.387, 0.2408], ['venus', 0.723, 0.6152], ['earth', 1, 1], ['mars', 1.524, 1.8808], ['jupiter', 5.203, 11.862], ['saturn', 9.537, 29.457], ['uranus', 19.19, 84.01], ['neptune', 30.07, 164.8]].map(([name, a, T]) => ({ name, a, T }));   // AU, years
