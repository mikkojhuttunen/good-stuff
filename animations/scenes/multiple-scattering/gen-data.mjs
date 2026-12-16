// Regenerates multiple-scattering.data.json with the Monte Carlo of engine/physics/optics/multiscatter.mjs (about a minute): node animations/scenes/multiple-scattering/gen-data.mjs
// Two families of runs over a Lambertian ground of albedo 0.2: HS = sun elevation sweep at tau = 0.3 (the principal plane only), TS = tau sweep at h = 15 (principal plane and a half sky).
import { writeFileSync } from 'node:fs';
import { simulate } from '../../engine/physics/optics/multiscatter.mjs';

const ALBEDO = 0.2, PHOTONS = 150000, ZS = []; for (let z = -88; z <= 88; z += 2) ZS.push(z);
const planeViews = ZS.map((z) => (z < 0 ? [-z, 180] : [z, 0]));
const RINGS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 85], PHIS = []; for (let p = 0; p <= 180; p += 20) PHIS.push(p);
const discViews = []; for (const z of RINGS) for (const p of z === 0 ? [0] : PHIS) discViews.push([z, p]);
const rd = (x) => Number(x.toPrecision(4));
const run = (tau, h, disc, seed) => {
  const views = disc ? planeViews.concat(discViews) : planeViews, res = simulate({ tau, albedo: ALBEDO, h, photons: PHOTONS, seed, views });
  const plane = res.slice(0, planeViews.length).map((c) => c.flatMap((o) => [rd(o.I), rd(o.Q)]));
  const out = { tau, h, plane }; if (disc) out.disc = res.slice(planeViews.length).map((c) => { const I = c.reduce((s, o) => s + o.I, 0), Q = c.reduce((s, o) => s + o.Q, 0), U = c.reduce((s, o) => s + o.U, 0); return [rd(I), rd(Q), rd(U)]; });
  return out;
};
const HS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((h, i) => run(0.3, h, false, 100 + i));
const TS = [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.2].map((tau, i) => run(tau, 15, true, 200 + i));
writeFileSync(new URL('./multiple-scattering.data.json', import.meta.url), JSON.stringify({ albedo: ALBEDO, photons: PHOTONS, zs: ZS, discViews, classes: ['1', '2', '3+', 'ground'], HS, TS }));
console.log('ok');
