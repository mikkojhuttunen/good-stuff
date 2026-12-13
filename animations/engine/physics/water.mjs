// SI units. Linear surface gravity waves, neglecting surface tension and currents.
const g = 9.81;
export const longSpeed = h => Math.sqrt(g * h);
export function phaseSpeed(h, wavelength) {
  const k = 2 * Math.PI / wavelength;
  return Math.sqrt(g * Math.tanh(k * h) / k);
}

// Staggered volume flux and elevation. The moving bed adds its rise to the
// local water level. Closed ends must be outside the domain of interest.
export function propagate(depth, lift, dx, dt, riseTime, steps, stride) {
  const n = depth.length, eta = new Float64Array(n), q = new Float64Array(n + 1);
  const frames = [eta.slice()];
  if (longSpeed(Math.max(...depth)) * dt > dx) throw new RangeError('CFL limit');
  const rise = t => (1 - Math.cos(Math.PI * Math.min(1, t / riseTime))) / 2;
  for (let j = 1; j <= steps; j++) {
    const dz = rise(j * dt) - rise((j - 1) * dt);
    for (let i = 1; i < n; i++) {
      q[i] -= g * dt / dx * (depth[i] + depth[i - 1]) / 2 * (eta[i] - eta[i - 1]);
    }
    for (let i = 0; i < n; i++) eta[i] += lift[i] * dz - dt / dx * (q[i + 1] - q[i]);
    if (j % stride === 0) frames.push(eta.slice());
  }
  return frames;
}

// Cross-section in km. A 2 m uplift over 120 s sends waves onto a continental shelf.
// The far boundaries are beyond wave travel in the first 4000 s.
const position = i => (i - 2200) / 2;
const depths = Array.from({ length: 4001 }, (_, i) =>
  4000 - 3900 * Math.min(1, Math.max(0, (position(i) - 160) / 250)));
const source = depths.map((_, i) => 2 * Math.exp(-0.5 * (position(i) / 34) ** 2));
let snapshots;
export function offshore(seconds) {
  snapshots ??= propagate(depths, source, 500, 2, 120, 2000, 4);
  const u = Math.max(0, Math.min(4000, seconds)) / 8;
  const j = Math.min(499, Math.floor(u)), f = u - j;
  const rise = (1 - Math.cos(Math.PI * Math.min(1, u / 15))) / 2;
  const points = [];
  let crest;
  for (let i = 1720; i <= 3400; i++) {
    const z = snapshots[j][i] * (1-f) + snapshots[j+1][i] * f;
    const point = { x: position(i), z, h: depths[i], uplift: rise * source[i] };
    if (point.x >= 0 && (!crest || point.z > crest.z)) crest = point;
    points.push(point);
  }
  return { points, crest };
}
