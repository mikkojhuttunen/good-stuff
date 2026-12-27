// physics/quantum: an electron in a box, quantum dots and where the electron of a hydrogen atom is found. Lengths in nm or pm as named, energies in eV.
//   boxLevel(n, L, m)        energy of level n in a box of L nm; m: mass in electron masses;  boxWave(n, u): wave at the share u of the box
//   dotSize(nm), glow(d)     diameter (nm) of a cadmium selenide dot whose first absorption peak is at nm; wavelength (nm) at which a dot of diameter d glows
//   dotEnergy(d)             energy of that photon;  BULK: energy gap of a large piece;  sphere(d): what a plain spherical box would give
//   found(n, seed)           n distances and places at which the electron of the ground state is found (pm)
//   cut(name, n, seed)       n places in a thin cut through the orbital '1s', '2s' or '2p' (pm);  psi(name, x, y): the wave there
//   inside(r)                chance to find the ground-state electron closer than r (pm)
import { rng } from './stochastic.mjs';
export const UNIT = 0.376030, BULK = 1.74, A0 = 52.9177, HC = 1239.84198, SHIFT = 15;   // UNIT: h^2 / 8 m in eV nm^2; SHIFT: the glow is about this much redder (nm)
export const boxLevel = (n, L = 1, m = 1) => (UNIT * n * n) / (m * L * L), boxWave = (n, u) => Math.sin(n * Math.PI * u);
export const dotSize = l => 1.6122e-9 * l ** 4 - 2.6575e-6 * l ** 3 + 1.6242e-3 * l * l - 0.4277 * l + 41.57;   // measured sizing curve
export function glow(d) { let a = 420, b = 660; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (dotSize(c) < d) a = c; else b = c; } return (a + b) / 2 + SHIFT; }
export const dotEnergy = d => HC / glow(d), sphere = d => BULK + (UNIT / (d / 2) ** 2) * (1 / 0.13 + 1 / 0.45) - (1.786 * 1.44) / (6.2 * (d / 2));
export const inside = r => 1 - Math.exp((-2 * r) / A0) * (1 + (2 * r) / A0 + 2 * (r / A0) ** 2), radial = r => (4 * r * r * Math.exp((-2 * r) / A0)) / A0 ** 3;
export function found(n, seed = 5) { const g = rng(seed); return Array.from({ length: n }, () => { const r = (-A0 / 2) * Math.log((1 - g()) * (1 - g()) * (1 - g())), c = 2 * g() - 1, f = 2 * Math.PI * g(), s = Math.sqrt(1 - c * c); return { r, x: r * s * Math.cos(f), y: r * c }; }); }
export const psi = (name, x, y) => { const r = Math.hypot(x, y) / A0; return name === '1s' ? Math.exp(-r) : name === '2s' ? ((2 - r) * Math.exp(-r / 2)) / 2 : ((y / A0) * Math.exp(-r / 2)) / 0.7358; };   // largest value 1
export function cut(name, n, seed = 7) { const g = rng(seed), R = name === '1s' ? 260 : 620, out = []; while (out.length < n) { const x = R * (2 * g() - 1), y = R * (2 * g() - 1); if (g() < psi(name, x, y) ** 2) out.push([x, y]); } return out; }
