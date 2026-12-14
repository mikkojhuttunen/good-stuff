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

// A single positive lobe, per metre of straight coast. SI units.
export const pulseLength = 6000;
export const pulseHeight = x => Math.abs(x) < pulseLength / 2
  ? (1 + Math.cos(2 * Math.PI * x / pulseLength)) / 2 : 0;
export function pulseArea(f) {
  return pulseLength / 2 * (f - Math.sin(2 * Math.PI * f) / (2 * Math.PI));
}

// Nonlinear shallow water equations. Hydrostatic reconstruction at each face
// balances gravity on the beach. The same mass flux leaves one cell and enters
// the next, including at the former shoreline. Both ends are closed.
export function beachRun(dx = 4, amplitude = 1) {
  if (![2, 4].includes(dx) || !(amplitude >= 0 && amplitude <= 1)) throw new RangeError('Unsupported beach grid or wave height');
  const dt = dx / 32, left = 12000 / dx, n = left + 1000 / dx;
  const bed = Float64Array.from({ length: n }, (_, i) => Math.max(-10, (i-left+0.5)*dx/200));
  const h = bed.map((b,i) => Math.max(0,-b) + amplitude*pulseHeight((i-left+0.5)*dx + 5000));
  const q = h.map(d => d > 10 ? 2*d*(longSpeed(d)-longSpeed(10)) : 0);
  const frames = [];
  let crossed = 0;
  for (let step = 0; step <= 1200/dt; step++) {
    if (step % (2/dt) === 0) {
      let sea = 0, land = 0;
      for (let i = 0; i < left; i++) sea += (h[i]+bed[i])*dx;
      for (let i = left; i < n; i++) land += h[i]*dx;
      frames.push({ sea, land, crossed, depth: h.slice(left-1000/dx, left+800/dx) });
    }
    let mass = 0, momentum = 0.5*g*h[0]**2;
    for (let i = 0; i < n; i++) {
      const a = h[i], b = h[i+1] ?? a;
      const u = a > 1e-7 ? q[i]/a : 0, v = b > 1e-7 ? (q[i+1] ?? -q[i])/b : 0;
      // The bed is nondecreasing. Reconstruct the left depth at the higher bed.
      const l = Math.max(0, a + bed[i] - (bed[i+1] ?? bed[i]));
      const s = Math.max(Math.abs(u)+longSpeed(l), Math.abs(v)+longSpeed(b));
      const flux = (l*u+b*v-s*(b-l))/2;
      const stress = (l*u*u+b*v*v+g*(l*l+b*b)/2-s*(b*v-l*u))/2;
      h[i] += dt/dx*(mass-flux);
      q[i] += dt/dx*(momentum-stress-g*(a*a-l*l)/2);
      if (i === left-1) crossed += dt*flux;
      mass = flux;
      momentum = stress;
    }
  }
  return frames;
}

// Linear Airy wave. Depth d is measured downward from the mean surface.
// Phase increases in time at a fixed particle, starting under a crest.
export function orbit(h, wavelength, amplitude, d, phase) {
  const k = 2 * Math.PI / wavelength;
  const scale = amplitude / Math.sinh(k*h);
  const a = scale * Math.cosh(k*(h-d)), b = scale * Math.sinh(k*(h-d));
  return { a, b, dx: a*Math.sin(phase), dz: b*Math.cos(phase) };
}

// Leading Stokes drift per period in a progressive wave with zero Eulerian mean.
// Integrate the wave velocity gradient sampled by the first-order orbit.
export function driftPerPeriod(h, wavelength, amplitude, d) {
  const { a, b } = orbit(h, wavelength, amplitude, d, 0);
  return Math.PI * (2*Math.PI/wavelength) * (a*a+b*b);
}
