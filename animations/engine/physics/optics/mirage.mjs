// Mirages by ray tracing in a spherical atmosphere with a temperature profile. A ray is followed from the observer (height h0, elevation alpha0)
// with the Bouguer invariant n r cos(beta) = const; state (r, phi, beta): r radius, phi polar angle from the observer, beta the angle of the ray above the local horizontal.
//   dr/ds = sin(beta), dphi/ds = cos(beta)/r, dbeta/ds = cos(beta) (n'/n + 1/r)
// Refractivity: n - 1 = 77.6e-6 P / T, with P and T falling as in a standard atmosphere (density scale height 8.4 km) and a profile on top:
//   'road'      a hot layer at the ground: T = T0 + dT exp(-h / 0.4 m)        (inferior mirage: the sky is seen on the road)
//   'inversion' a temperature rise dT through a layer at 60 m, 15 m thick      (superior mirage: ducting, Novaya Zemlya)
export const RE = 6371000, D = Math.PI / 180, H_DENS = 8400, N0 = 2.73e-4;
export const temperature = (h, dT = 0, mode = 'inversion') => 288 - 0.0065 * Math.min(h, 11000) + (mode === 'road' ? dT * Math.exp(-h / 0.4) : dT / (1 + Math.exp(-(h - 60) / 15)));
export const nOf = (h, dT = 0, mode = 'inversion', sc = 1) => 1 + N0 * sc * (288 / temperature(h, dT, mode)) * Math.exp(-h / H_DENS);
const dn = (h, dT, mode, sc = 1) => (nOf(h + 0.02, dT, mode, sc) - nOf(h - 0.02, dT, mode, sc)) / 0.04;
// gradient of the refractivity in 1/m
export const gradient = (h, dT = 0, mode = 'inversion', sc = 1) => dn(h, dT, mode, sc);
export function ray(h0, alpha0, { dT = 0, mode = 'inversion', ds = 100, xmax = 300000, hmax = 100000, record = false, stay = 600000, sc = 1 } = {}) {
  let r = RE + h0, phi = 0, beta = alpha0 * D, x = 0, s = 0; const pts = record ? [[0, h0]] : null;
  const f = (r_, b) => { const h = r_ - RE, n = nOf(h, dT, mode, sc); return [Math.sin(b), Math.cos(b) / r_, Math.cos(b) * (dn(h, dT, mode, sc) / n + 1 / r_)]; };
  let hit = false, outcome = 'trapped';
  for (let i = 0; i < 400000; i++) {
    const h = r - RE, step = ds > 0 ? Math.min(ds, Math.max(1, 0.05 * Math.abs(h) + 1)) : 0, st = ds < 0 ? Math.min(-ds * 1, Math.max(20, 0.1 * h)) : step;
    const k1 = f(r, beta), k2 = f(r + 0.5 * st * k1[0], beta + 0.5 * st * k1[2]), k3 = f(r + 0.5 * st * k2[0], beta + 0.5 * st * k2[2]), k4 = f(r + st * k3[0], beta + st * k3[2]);
    r += (st / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); phi += (st / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); beta += (st / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); s += st; x = RE * phi;
    if (record && i % Math.max(1, Math.round(xmax / 2000 / st)) === 0) pts.push([x, r - RE]);
    if (r < RE) { hit = true; outcome = 'ground'; break; }
    if (r - RE > hmax) { outcome = 'escaped'; break; }
    if (x > stay) { outcome = 'trapped'; break; }
  }
  if (record) pts.push([x, r - RE]);
  const alt = (beta - phi) / D;   // direction of the ray against the observer's horizontal: the true altitude of a source at infinity (if escaped)
  return { pts, hit, outcome, alt, x, s };
}
// true altitude of a source at infinity against the apparent altitude (the elevation at the observer), for a profile; memoised
const cache = new Map();
export function altitudeMap(dT, mode = 'inversion', h0 = 10, a0 = -0.6, a1 = 1.4, n = 281, sc = 1) {
  const key = [dT, mode, h0, a0, a1, n, sc].join('|'); if (cache.has(key)) return cache.get(key);
  const rows = []; for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / (n - 1), r = ray(h0, a, { dT, mode, ds: -400, hmax: 100000, stay: 3.0e6, sc }); if (r.outcome === 'escaped') rows.push([a, r.alt]); }
  cache.set(key, rows); return rows;
}
// apparent altitude(s) of a source at true altitude h: all crossings of the map; the highest one is the main image
export function apparentFor(rows, h) { const out = []; for (let i = 0; i + 1 < rows.length; i++) { const [a, t] = rows[i], [b, u] = rows[i + 1]; if ((t - h) * (u - h) <= 0 && t !== u) out.push(a + ((h - t) / (u - t)) * (b - a)); } return out.sort((p, q) => q - p); }
export const SUN_RADIUS_DEG = 0.2665;
