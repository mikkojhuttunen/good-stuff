// Crepuscular and anticrepuscular rays: parallel sunbeams seen in perspective, and why they show in haze.
// Direction vectors in the observer's frame: az measured from the Sun's azimuth, el above the horizon:
// d = (cos el cos az, cos el sin az, sin el). The Sun is s = (cos es, 0, sin es). A beam through a cloud gap is a plane through the
// observer and the Sun, so on the sky it is a great circle through the Sun and the antisolar point, labelled by the angle phi around the Sun axis.
const D = Math.PI / 180;
export const sunVec = (es) => [Math.cos(es * D), 0, Math.sin(es * D)];
export const beamDir = (phi, psi, es) => {            // point on the beam at angle psi from the Sun (degrees); phi around the axis (degrees)
  const s = sunVec(es), u1 = [-Math.sin(es * D), 0, Math.cos(es * D)], u2 = [0, 1, 0], c = Math.cos(phi * D), q = Math.sin(phi * D), cp = Math.cos(psi * D), sp = Math.sin(psi * D);
  return [0, 1, 2].map((i) => cp * s[i] + sp * (c * u1[i] + q * u2[i]));
};
export const azEl = (d) => [Math.atan2(d[1], d[0]) / D, Math.asin(Math.max(-1, Math.min(1, d[2]))) / D];
export const angleBetween = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / D;
// Henyey-Greenstein phase function (per steradian, normalised to integrate to 1)
export const hg = (psi, g) => { const c = Math.cos(psi * D); return (1 - g * g) / (4 * Math.PI * (1 + g * g - 2 * g * c) ** 1.5); };
// haze: a strong forward lobe (large particles) and a weak back lobe, plus Rayleigh scattering of the molecules
export const phase = (psi, g1 = 0.75, g2 = -0.25, w = 0.85, mol = 0.1) => { const c = Math.cos(psi * D); return (1 - mol) * (w * hg(psi, g1) + (1 - w) * hg(psi, g2)) + mol * (3 / (16 * Math.PI)) * (1 + c * c); };
// the brightness of a beam seen in direction el: the haze column along the line of sight grows as 1/sin(el) (saturating)
export const column = (el, k = 0.25) => { const s = Math.sin(Math.max(el, 2) * D); return 1 - Math.exp(-k / s); };
export const beamBrightness = (psi, el) => phase(psi) * column(el);
// the angle at the observer between two parallel lines a distance w apart, at distance d along them, seen across: 2 atan(w/2d) (degrees)
export const apparentSeparation = (w, d) => 2 * Math.atan(w / (2 * d)) / D;
// gap positions (degrees around the Sun axis), seeded
export const gaps = (n = 9, seed = 5) => { let x = seed * 2654435761 >>> 0; const r = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; const a = []; for (let i = 0; i < n; i++) a.push({ phi: -85 + (170 * (i + 0.5)) / n + (r() - 0.5) * 8, half: 1.2 + 2.6 * r() }); return a; };
