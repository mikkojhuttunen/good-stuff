// electrostatics: point charges, field lines, plates and charged strips in SI units. Pure; no drawing.
//   coulomb(q1, q2, r)                 force (N), positive when the charges push each other apart
//   field(charges, p), potential(...)  charges: [{ q, x, y }], p: [x, y]; the field in the plane of the charges
//   fieldLine(charges, start, opts)    one line, from start along the field (or against it)
//   lines(charges, opts)               lines from every positive charge, their number proportional to the charge, and the lines
//                                      that reach a negative charge from outside the box
//   zeroPoint(q1, q2, d)               place between two charges of the same sign where the field vanishes, from q1
//   strips({ sigma, w, d })            two long parallel strips with an even charge: field(p), centre(), ideal,
//                                      mean(): voltage / gap on the middle line, between(u): field on that line, u from 0 (plus) to 1
export const K = 8.9875517862e9, EPS0 = 1 / (4 * Math.PI * K);
export const coulomb = (q1, q2, r) => (K * q1 * q2) / (r * r);
export const field = (charges, [x, y]) => charges.reduce(([a, b], c) => { const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy), f = (K * c.q) / (r * r * r); return [a + f * dx, b + f * dy]; }, [0, 0]);
export const potential = (charges, [x, y], rMin = 0) => charges.reduce((s, c) => s + (K * c.q) / Math.max(rMin, Math.hypot(x - c.x, y - c.y)), 0);
export const zeroPoint = (q1, q2, d) => d / (1 + Math.sqrt(q2 / q1));

// Follow a field F(p) from start with steps of equal length (midpoint rule). stop(p) ends the line.
export function follow(F, start, { step, max = 600, stop = () => false, sign = 1 }) {
  const dir = p => { const [a, b] = F(p), l = Math.hypot(a, b); return l > 0 ? [(sign * a) / l, (sign * b) / l] : null; }, pts = [start]; let p = start;
  for (let i = 0; i < max; i++) { const k1 = dir(p); if (!k1) break; const k2 = dir([p[0] + (step / 2) * k1[0], p[1] + (step / 2) * k1[1]]); if (!k2) break; p = [p[0] + step * k2[0], p[1] + step * k2[1]]; pts.push(p); if (stop(p)) break; }
  return pts;
}
export const fieldLine = (charges, start, { step, rStop, box, max, sign = 1 }) => follow(p => field(charges, p), start, { step, max, sign, stop: ([x, y]) => (box && (x < box[0] || x > box[1] || y < box[2] || y > box[3])) || charges.some(c => c.q * sign < 0 && Math.hypot(x - c.x, y - c.y) < rStop) });
export function lines(charges, { perUnit = 12, unit, r0, phase = 0.5, ...opts }) {
  const from = (c, sign) => { const n = Math.round((perUnit * Math.abs(c.q)) / unit); return Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * (i + phase)) / n; return fieldLine(charges, [c.x + r0 * Math.cos(a), c.y + r0 * Math.sin(a)], { ...opts, sign }); }); };
  const met = l => charges.some(c => c.q > 0 && Math.hypot(l.at(-1)[0] - c.x, l.at(-1)[1] - c.y) < opts.rStop);
  return [...charges.filter(c => c.q > 0).flatMap(c => from(c, 1)), ...charges.filter(c => c.q < 0).flatMap(c => from(c, -1).filter(l => !met(l)).map(l => l.reverse()))];
}

// Two strips of width w (across the picture), a distance d apart, very long in depth; the upper one +sigma, the lower one -sigma.
export function strips({ sigma, w, d }) {
  const a = w / 2, one = (s, y0) => ([x, y]) => { const h = y - y0, c = s / (2 * Math.PI * EPS0); return [(c / 2) * Math.log(((x + a) ** 2 + h * h) / ((x - a) ** 2 + h * h)), h === 0 ? 0 : c * (Math.atan((x + a) / h) - Math.atan((x - a) / h))]; }, up = one(sigma, d / 2), low = one(-sigma, -d / 2);
  return { field: p => { const u = up(p), l = low(p); return [u[0] + l[0], u[1] + l[1]]; }, centre: () => (sigma / EPS0) * (2 / Math.PI) * Math.atan(w / d), ideal: sigma / EPS0,
    between: u => (sigma / (Math.PI * EPS0)) * (Math.atan2(a, d * u) + Math.atan2(a, d * (1 - u))), mean: () => ((2 * sigma) / (Math.PI * EPS0)) * (Math.atan(a / d) + (a / (2 * d)) * Math.log(1 + (d * d) / (a * a))) };
}
