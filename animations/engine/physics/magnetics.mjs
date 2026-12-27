// magnetics: static fields and slow induction in SI units. Pure; no drawing. Self-induction is left out.
//   loopA, loopB            vector potential and field of a circular current loop (exact, elliptic integrals)
//   magnet({ Br, a, L })    bar magnet as a uniformly magnetised cylinder: { B(rho, z), A(rho, z), lines(...) }, z along the axis, S to N
//   coilFlux(mag, coil, z)  flux linked by N turns of a coaxial coil when the magnet's centre is at z from the coil's centre
//   induced(...)            flux, voltage and current while the magnet moves; brakingForce, rotatingLoop, wireB, wireForce, transformer
//   uniformPoles, curvedPoles, loopState   a loop at any angle and speed between flat or curved poles
export const MU0 = 4e-7 * Math.PI;

// Complete elliptic integrals K and E by the arithmetic-geometric mean; m = k^2.
export function ellipticKE(m) {
  let a = 1, b = Math.sqrt(1 - m), c = Math.sqrt(m), s = c * c / 2, p = 1;
  for (let i = 0; i < 40 && c > 1e-15; i++) { const an = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = an; s += p * c * c; p *= 2; }
  const K = Math.PI / (2 * a); return [K, K * (1 - s)];
}
export function loopA(I, a, rho, z) {
  if (rho < 1e-12) return 0;
  const q = (a + rho) ** 2 + z * z, m = (4 * a * rho) / q, [K, E] = ellipticKE(m);
  return m < 1e-6 ? (MU0 * I * a * a * rho) / (4 * (a * a + z * z + rho * rho) ** 1.5) : ((MU0 * I) / (Math.PI * Math.sqrt(m))) * Math.sqrt(a / rho) * ((1 - m / 2) * K - E);
}
// Field components [B_rho, B_z].
export function loopB(I, a, rho, z) {
  const c = (MU0 * I) / (2 * Math.PI); if (rho < 1e-9) return [0, (MU0 * I * a * a) / (2 * (a * a + z * z) ** 1.5)];
  const q = (a + rho) ** 2 + z * z, d = (a - rho) ** 2 + z * z, [K, E] = ellipticKE((4 * a * rho) / q), r = Math.sqrt(q);
  return [((c * z) / (rho * r)) * (-K + ((a * a + rho * rho + z * z) / d) * E), (c / r) * (K + ((a * a - rho * rho - z * z) / d) * E)];
}

export function magnet({ Br = 1.2, a = 0.01, L = 0.08, slices = 48 } = {}) {
  const I = ((Br / MU0) * L) / slices, zs = Array.from({ length: slices }, (_, i) => L * ((i + 0.5) / slices - 0.5));
  const A = (rho, z) => zs.reduce((s, z0) => s + loopA(I, a, rho, z - z0), 0), B = (rho, z) => zs.reduce((s, z0) => { const b = loopB(I, a, rho, z - z0); return [s[0] + b[0], s[1] + b[1]]; }, [0, 0]);
  // Field lines outside the magnet, from the N end to the S end, in the half plane rho > 0: [[z, rho], ...]. They cut the N face at
  // equal steps of flux. A line that leaves the box is followed from the other pole as well (the field is symmetric in z).
  const lines = ({ n = 5, step = a / 5, zMax = 3 * L, rhoMax = 1.5 * L } = {}) => Array.from({ length: n }, (_, i) => {
    let p = [L / 2 + 1e-6, a * Math.sqrt((i + 0.5) / n) * 0.98]; const pts = [p], dir = ([z, r]) => { const [br, bz] = B(Math.abs(r), z), l = Math.hypot(br, bz); return [bz / l, br / l]; };
    for (let j = 0; j < 4000; j++) {
      const k1 = dir(p), k2 = dir([p[0] + (step / 2) * k1[0], p[1] + (step / 2) * k1[1]]); p = [p[0] + step * k2[0], p[1] + step * k2[1]];
      if (p[0] <= 0) { const u = pts.at(-1)[0] / (pts.at(-1)[0] - p[0]); pts.push([0, pts.at(-1)[1] + u * (p[1] - pts.at(-1)[1])]); return { closed: true, pts: [...pts, ...pts.slice(0, -1).reverse().map(([z, r]) => [-z, r])] }; }
      pts.push(p); if (Math.abs(p[0]) > zMax || p[1] > rhoMax) break;
    }
    return { closed: false, pts };
  });
  return { Br, a, L, A, B, lines, moment: (Br / MU0) * Math.PI * a * a * L };
}

// coil: { N turns, r radius, l length }. The winding is summed at `rings` places.
export function coilFlux(mag, { N, r, l }, z, rings = 12) { let s = 0; for (let i = 0; i < rings; i++) s += 2 * Math.PI * r * mag.A(r, l * ((i + 0.5) / rings - 0.5) - z); return (N * s) / rings; }

// Voltage of an evenly wound coil of any length l > 0 when the magnet (centre at z) moves at the speed v. The sum over the turns is an
// integral, and its slope needs only the two ends: u = -(N / l) v (flux through the first end - flux through the last end).
export const endFluxes = (mag, { r, l }, z) => [-l / 2, l / 2].map(e => 2 * Math.PI * r * mag.A(r, e - z));
export const evenCoilVoltage = (mag, coil, z, v) => { const [a, b] = endFluxes(mag, coil, z); return (-coil.N / coil.l) * v * (a - b); };

// The magnet moves along z(t). voltage = - d(flux)/dt; the current is voltage / R. Sampled once, read with at().
export function induced(mag, coil, z, { tEnd, dt = 0.02, R = 100 }) {
  const n = Math.round(tEnd / dt), h = tEnd / n, F = t => coilFlux(mag, coil, z(t)), e = h / 4;
  const rows = Array.from({ length: n + 1 }, (_, i) => { const t = i * h, u = -(F(t + e) - F(t - e)) / (2 * e); return { t, z: z(t), flux: F(t), u, i: u / R }; });
  let q = 0; rows.forEach((r, i) => { if (i) q += (h * (r.i + rows[i - 1].i)) / 2; r.q = q; });
  return { h, rows, at(t) { const f = Math.max(0, Math.min(n, t / h)), i = Math.min(n - 1, Math.floor(f)), w = f - i, a = rows[i], b = rows[i + 1]; return Object.fromEntries(Object.keys(a).map(k => [k, a[k] + (b[k] - a[k]) * w])); } };
}

// Force (N) of the induced current on the magnet, along its axis, from the energy balance: the hand's power F v becomes u^2 / R.
// Its sign is always against the speed v (Lenz's law).
export const brakingForce = (u, R, v) => (Math.abs(v) < 1e-9 ? 0 : -(u * u) / (R * v));

// Loop of N turns and area S turning at angular speed w in a uniform field B. angle 0: the field runs straight through the loop.
export const rotatingLoop = ({ N = 1, B, S, w }, t) => ({ angle: w * t, flux: N * B * S * Math.cos(w * t), u: N * B * S * w * Math.sin(w * t) });
export const wireB = (I, r) => (MU0 * I) / (2 * Math.PI * r);
// Force between two long parallel wires (N) on the length l. Positive: they attract (currents in the same direction).
export const wireForce = (I1, I2, d, l = 1) => (MU0 * I1 * I2 * l) / (2 * Math.PI * d);
// Ideal transformer.
export const transformer = ({ N1, N2, U1, I2 = 0 }) => ({ U2: (U1 * N2) / N1, I1: (I2 * N2) / N1, I2 });

// Shape of the flux through a turning loop between two poles, in units of B S: f(angle) and its falling slope g = -df/d(angle).
// The voltage at any speed w is N B S w g(angle). uniform: flat poles. curvedPoles: a radial field under pole shoes that cover `arc`.
export const uniformPoles = { f: Math.cos, g: Math.sin };
export function curvedPoles(arc = (2 * Math.PI) / 3) {
  const e = (Math.PI - arc) / 2, H = Math.PI / 2, q = a => (a <= e ? H - e + (Math.cos(a) - Math.cos(e)) / Math.sin(e) : H - a);
  return { g: a => Math.max(-1, Math.min(1, Math.sin(a) / Math.sin(e))), f: a => { const t = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), u = t > Math.PI ? 2 * Math.PI - t : t; return u <= H ? q(u) : -q(Math.PI - u); } };
}
export const loopState = ({ N, B, S }, poles, angle, w) => ({ angle, w, flux: N * B * S * poles.f(angle), u: N * B * S * w * poles.g(angle) });
