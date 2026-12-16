// Charged particles in the Earth's dipole field and the solar-wind obstacle (pure functions, SI where a unit is named, lengths in Earth radii R_E otherwise).
//   dipole field B = B_E R_E^3 / r^5 (-3xz, -3yz, r^2 - 3z^2) (north-pointing at the equator); field lines r = L R_E cos^2(lat)
//   B along a line / B at its equator = sqrt(1 + 3 sin^2 lat) / cos^6 lat; first adiabatic invariant sin^2(alpha) / B = const gives the mirror latitude
//   the loss cone is the equatorial pitch angle below which the mirror point lies below the atmosphere
//   the standoff distance of the magnetopause from pressure balance, the solar wind stream bending round it
export const MU0 = 4e-7 * Math.PI, MP = 1.67262e-27, QE = 1.602177e-19, C = 2.99792458e8, RE = 6.371e6, B_E = 31.2e-6, AU_KM = 1.496e8;
export const MC2 = { electron: 511.0, proton: 938272.0 };   // keV
export const lineB = (lat) => Math.sqrt(1 + 3 * Math.sin(lat) ** 2) / Math.cos(lat) ** 6;
export const footprint = (L) => Math.acos(1 / Math.sqrt(L));                       // latitude where the line of shell L meets r = R_E (radians)
export const shellOf = (latDeg) => 1 / Math.cos((latDeg * Math.PI) / 180) ** 2;
export const lossCone = (L) => Math.asin(Math.sqrt(1 / lineB(footprint(L))));    // radians
export function mirrorLat(alphaEq, L) {                                           // radians; the footprint if the particle is in the loss cone
  const f = footprint(L), target = 1 / Math.sin(alphaEq) ** 2; if (lineB(f) <= target) return f;
  let lo = 0, hi = f; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (lineB(m) < target) lo = m; else hi = m; } return (lo + hi) / 2;
}
export const equatorB = (L) => B_E / L ** 3;                                      // tesla
// gyration of a particle of kinetic energy T (keV) in a field B (tesla): speed, gyroradius (m) for the full speed perpendicular, period (s)
export function gyro(kind, T, B) {
  const mc2 = MC2[kind], pc = Math.sqrt(T * T + 2 * T * mc2), gamma = 1 + T / mc2, v = C * Math.sqrt(1 - 1 / gamma ** 2);
  const m = (mc2 * 1e3 * QE) / (C * C);
  return { v, rg: (pc * 1e3) / (C * B), period: (2 * Math.PI * gamma * m) / (QE * B) };
}
// points (rho, z) in R_E of the field line of shell L from latitude -lam to +lam
export function fieldLine(L, n = 90, lam = footprint(L)) { const p = []; for (let i = 0; i <= n; i++) { const a = -lam + (2 * lam * i) / n; p.push([L * Math.cos(a) ** 3, L * Math.cos(a) ** 2 * Math.sin(a)]); } return p; }
export const lineLength = (L, lam = footprint(L), n = 400) => { let s = 0; for (let i = 0; i < n; i++) { const a = -lam + (2 * lam * (i + 0.5)) / n; s += L * Math.cos(a) * Math.sqrt(1 + 3 * Math.sin(a) ** 2) * ((2 * lam) / n); } return s; };   // R_E
// motion of the guiding centre on the line of shell L with equatorial pitch angle alphaEq, as functions of a scaled time tau in [0,1):
//   trapped: one whole bounce (south mirror point -> north mirror point -> back); precipitating (alphaEq inside the loss cone): the one-way trip equator -> atmosphere.
//   lat(tau) latitude (rad), psi(tau) gyrophase (rad, advancing, closing a whole number of turns over a bounce), rg(lat) gyroradius for rgEq at the equator
export function bounce(L, alphaEq, { turnsEq = 1, n = 800 } = {}) {
  const lm = mirrorLat(alphaEq, L), precip = lm >= footprint(L) - 1e-9, sa2 = Math.sin(alphaEq) ** 2;
  const lat0 = precip ? 0 : -lm, th0 = precip ? 0 : -Math.PI / 2, th1 = Math.PI / 2;
  const lats = [], ts = [0], ps = [0]; let t = 0, ps_ = 0;
  for (let i = 0; i <= n; i++) lats.push(precip ? lm * (i / n) : lm * Math.sin(th0 + ((th1 - th0) * i) / n));
  for (let i = 0; i < n; i++) {
    const a = precip ? (lats[i] + lats[i + 1]) / 2 : lm * Math.sin(th0 + ((th1 - th0) * (i + 0.5)) / n), dl = lats[i + 1] - lats[i];
    const vpar = Math.sqrt(Math.max(1e-9, 1 - sa2 * lineB(a))), ds = Math.cos(a) * Math.sqrt(1 + 3 * Math.sin(a) ** 2) * Math.abs(dl);
    t += ds / vpar; ps_ += (ds / vpar) * lineB(a); ts.push(t); ps.push(ps_);
  }
  const half = precip ? 1 : 2, T = t * half, PS = ps_ * half, scale = precip ? turnsEq * 2 * Math.PI / PS : Math.max(1, Math.round(turnsEq * 2 * Math.PI / PS * (PS / (2 * Math.PI)))) * 2 * Math.PI / PS;
  const sample = (arr, x) => { const f = Math.max(0, Math.min(n - 1e-9, x * n)), i = Math.floor(f); return arr[i] + (arr[i + 1] - arr[i]) * (f - i); };
  const inv = (target) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= target) lo = m; else hi = m; } return lo + (target - ts[lo]) / Math.max(1e-12, ts[lo + 1] - ts[lo]); };
  const at = (tau) => {
    const u = ((tau % 1) + 1) % 1; let x, ph;
    if (precip) { x = inv(u * t); ph = sample(ps, x / n) ; return { lat: sample(lats, x / n), psi: ph * scale }; }
    if (u < 0.5) { x = inv(u * 2 * t); return { lat: sample(lats, x / n), psi: sample(ps, x / n) * scale }; }
    x = inv((1 - u) * 2 * t); return { lat: sample(lats, x / n), psi: (2 * ps_ - sample(ps, x / n)) * scale };
  };
  return { at, lm, precip, period: T, L, alphaEq };
}
export const rgAt = (rgEq, lat) => rgEq / Math.sqrt(lineB(lat));
// full equation of motion in the dipole field (Boris pusher, q/m = 1, length unit R_E, om0 = gyrofrequency at the surface equator): returns the sampled path.
export function boris(pos, vel, om0, tMax, every = 40) {
  let [x, y, z] = pos, [vx, vy, vz] = vel; const out = [[x, y, z]]; let t = 0, k = 0;
  while (t < tMax) {
    const r2 = x * x + y * y + z * z, r = Math.sqrt(r2), r5 = r2 * r2 * r, bx = (om0 * -3 * x * z) / r5, by = (om0 * -3 * y * z) / r5, bz = (om0 * (r2 - 3 * z * z)) / r5;
    const bm = Math.hypot(bx, by, bz), dt = 0.04 / bm, tx = (bx * dt) / 2, ty = (by * dt) / 2, tz = (bz * dt) / 2, t2 = tx * tx + ty * ty + tz * tz, sx = (2 * tx) / (1 + t2), sy = (2 * ty) / (1 + t2), sz = (2 * tz) / (1 + t2);
    const px = vx + (vy * tz - vz * ty), py = vy + (vz * tx - vx * tz), pz = vz + (vx * ty - vy * tx);
    vx += py * sz - pz * sy; vy += pz * sx - px * sz; vz += px * sy - py * sx;
    x += vx * dt; y += vy * dt; z += vz * dt; t += dt;
    if (x * x + y * y + z * z < 1) break;
    if (++k % every === 0) out.push([x, y, z]);
  }
  return { path: out, v: [vx, vy, vz], t };
}
// solar wind: the magnetopause stand-off distance (R_E) from the balance of the wind's dynamic pressure and the compressed dipole field, n in cm^-3, v in km/s
export const standoff = (n, v) => (2 * B_E ** 2 / (MU0 * MP * n * 1e6 * (v * 1e3) ** 2)) ** (1 / 6);
export const bowShockStandoff = (r0) => 1.3 * r0;
export const travelDays = (v) => AU_KM / v / 86400;
// parabolic shape: sunward coordinate of the magnetopause (nose at r0) at distance y from the Sun-Earth line, and a stream line of impact parameter y0 bending round it
export const parabola = (r0, y) => r0 - (y * y) / (4 * r0);
export const streamY = (r0, y0, xs) => { const w2 = xs < r0 ? 4 * r0 * (r0 - xs) : 0; return Math.sign(y0 || 1) * Math.sqrt(y0 * y0 + w2); };
