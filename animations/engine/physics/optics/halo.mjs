// halo: light through hexagonal ice crystals (22 degree halo, 46 degree halo, sundogs). Pure functions, no DOM.
// Crystal frame: c-axis = z, six side faces with outward normals at angles 0, 60, ... 300 degrees in the xy plane, two basal faces +z and -z.
// A ray passes through two faces: two side faces two steps apart (apex 60 degrees: the 22 degree halo) or a side face and a basal face (apex 90 degrees: the 46 degree halo).
// Directions are propagation directions of light; the observer sees the source in the direction -d. Wavelengths in micrometres.

const D2R = Math.PI / 180;
// Refractive index of ice (Cauchy fit to 0.486 / 0.589 / 0.656 um: 1.3134 / 1.3104 / 1.3078)
export const iceIndex = (wl) => 1.3010 + 0.00293 / (wl * wl);
export const WL = { red: 0.656, green: 0.55, blue: 0.486 };
export const minDeviation = (apex, n) => 2 * Math.asin(n * Math.sin(apex / 2)) - apex;
// In-plane deviation of a ray through a prism of apex angle `apex` for the incidence angle `inc` (both radians); NaN when it is totally reflected.
export function deviation2d(inc, apex, n) {
  const r1 = Math.asin(Math.sin(inc) / n), r2 = apex - r1, s = n * Math.sin(r2); if (s > 1) return NaN;
  return inc + Math.asin(s) - apex;
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
// Vector refraction of direction d at a surface with unit normal nrm pointing to the incident side (d . nrm < 0), from index n1 into n2; null for total internal reflection.
export function refract(d, nrm, n1, n2) {
  const eta = n1 / n2, c = -dot(d, nrm), k = 1 - eta * eta * (1 - c * c); if (k < 0) return null;
  const f = eta * c - Math.sqrt(k); return [eta * d[0] + f * nrm[0], eta * d[1] + f * nrm[1], eta * d[2] + f * nrm[2]];
}
export const FACES = [...Array(6).keys()].map((k) => [Math.cos(k * 60 * D2R), Math.sin(k * 60 * D2R), 0]).concat([[0, 0, 1], [0, 0, -1]]);
// Face pairs (entry, exit): '60' side faces two apart, '90' a side and a basal face
export const PAIRS = {
  60: [...Array(6).keys()].flatMap((a) => [[a, (a + 2) % 6], [a, (a + 4) % 6]]),
  90: [...Array(6).keys()].flatMap((a) => [[a, 6], [a, 7], [6, a], [7, a]]),
};
// Orientation: rows of the lab-from-crystal rotation. c is the lab direction of the c-axis, roll turns the crystal about it.
export function orient(c, roll) {
  const cc = norm(c), t = Math.abs(cc[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = norm(cross(t, cc)), e2 = cross(cc, e1), cr = Math.cos(roll), sr = Math.sin(roll);
  const x = [0, 1, 2].map((i) => cr * e1[i] + sr * e2[i]), y = [0, 1, 2].map((i) => -sr * e1[i] + cr * e2[i]);
  return { x, y, z: cc };   // columns: lab vectors of the crystal axes
}
const toCrystal = (R, v) => [dot(R.x, v), dot(R.y, v), dot(R.z, v)], toLab = (R, v) => [0, 1, 2].map((i) => v[0] * R.x[i] + v[1] * R.y[i] + v[2] * R.z[i]);
// Trace the light direction dIn (lab) through a crystal of orientation R and index n. Returns every valid passage [{ pair, dOut (lab), w }] with w the cosine of the incidence on
// the entry face (the flux through it); an exit that is totally reflected, or a face not lit, gives nothing.
export function through(dIn, R, n, kinds = ['60']) {
  const d = toCrystal(R, dIn), out = [];
  for (const kind of kinds) for (const [a, b] of PAIRS[kind]) {
    const na = FACES[a], nb = FACES[b], ca = dot(d, na); if (ca >= -1e-9) continue;
    const t = refract(d, na, 1, n); if (!t || dot(t, nb) <= 1e-9) continue;
    const o = refract(t, nb.map((v) => -v), n, 1); if (!o) continue;
    out.push({ kind, pair: [a, b], dOut: toLab(R, o), w: -ca });
  }
  return out;
}
export const angleDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / Math.hypot(...a) / Math.hypot(...b)))) / D2R;
// Plate crystals (c-axis vertical, y up) and the sun at elevation h (radians), straight ahead (azimuth 0). Sky direction of a ray with propagation direction d: u = -d, az = atan2(ux, uz), el = asin(uy).
export const sunDir = (h) => [0, Math.sin(h), Math.cos(h)];   // apparent direction of the sun, towards the sun
export const skyAzEl = (d) => { const u = d.map((v) => -v); return [Math.atan2(u[0], u[2]), Math.asin(Math.max(-1, Math.min(1, u[1])))]; };
// Azimuth offset of the sundog for sun elevation h: the minimum azimuth difference the vertical-axis plates send light to (a turning point of the exit azimuth as the plate turns).
export function sundogOffset(h, n, step = 0.05) {
  const dIn = sunDir(h).map((v) => -v); let best = Infinity;
  for (let roll = 0; roll < 360; roll += step) for (const p of through(dIn, orient([0, 1, 0], roll * D2R), n, ['60'])) { const [az] = skyAzEl(p.dOut); if (az > 0 && az < best) best = az; }
  return best;
}
