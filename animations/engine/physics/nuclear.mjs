// nuclear: energy of fission, chain reaction, slowing down of neutrons, heat after shutdown and a reactor in time. Pure; no drawing.
//   MASS, bound(name)              atomic masses (u); binding energy in MeV from the masses;  per(name): the same for one nucleon
//   released(before, after)        energy of a reaction in MeV from the masses; names or [name, count]
//   chain(k, n)                    neutrons after n generations, starting from 1: k^n
//   speed(E), collisions(E0, E1)   speed of a neutron (E in eV); mean number of collisions with hydrogen that slow it from E0 to E1
//   burnt(P)                       { perSecond, kgPerDay, coalPerDay, gramsLost } of a reactor of thermal power P (W), 200 MeV in one fission
//   afterheat(t, T)                share of the power that is left t seconds after shutdown when the reactor has run for T seconds (rule of Way and Wigner)
//   kinetics({ rho, feedback })    power against time with the six groups of delayed neutrons of uranium-235; prompt(rho, t): the same if there were none
import { at } from './ode.mjs';
export const U = 931.49410, EV = 1.602176634e-19, C = 299792458, NEUTRON = 1.00866492, HYDROGEN = 1.00782503;   // MeV in one u; J; m/s; u
export const MASS = { 'H-2': [1, 2, 2.01410178], 'He-4': [2, 4, 4.00260325], 'Li-7': [3, 7, 7.01600344], 'C-12': [6, 12, 12], 'O-16': [8, 16, 15.99491462], 'Ne-20': [10, 20, 19.99244018], 'Si-28': [14, 28, 27.97692653], 'Ca-40': [20, 40, 39.96259098], 'Fe-56': [26, 56, 55.93493633], 'Kr-92': [36, 92, 91.926156], 'Sn-120': [50, 120, 119.902202], 'Ba-141': [56, 141, 140.914411], 'Au-197': [79, 197, 196.96657], 'Pb-208': [82, 208, 207.976652], 'U-235': [92, 235, 235.0439299], 'U-238': [92, 238, 238.050788] };
export const mass = n => (n === 'n' ? NEUTRON : MASS[n][2]);
export const bound = n => { const [Z, A, m] = MASS[n]; return (Z * HYDROGEN + (A - Z) * NEUTRON - m) * U; }, per = n => bound(n) / MASS[n][1];
export const total = list => list.reduce((s, v) => (Array.isArray(v) ? s + v[1] * mass(v[0]) : s + mass(v)), 0);
export const released = (a, b) => (total(a) - total(b)) * U;
export const FISSION = { before: ['n', 'U-235'], after: ['Ba-141', 'Kr-92', ['n', 3]], all: 200, born: 2.43 };   // all: MeV with the later decays; born: neutrons in one fission on average
export const chain = (k, n) => k ** n;
export const speed = E => Math.sqrt((2 * E * EV) / (NEUTRON * 1.66053907e-27)), collisions = (E0, E1) => Math.log(E0 / E1);   // in hydrogen ln E falls by 1 in a collision on average
export const FAST = 2e6, SLOW = 0.025;   // eV
export function burnt(P, coal = 25e6) { const perSecond = P / (FISSION.all * 1e6 * EV), day = 86400; return { perSecond, kgPerDay: perSecond * day * MASS['U-235'][2] * 1.66053907e-27, coalPerDay: (P * day) / coal, gramsLost: ((P * day) / C ** 2) * 1000 }; }
export const OL3 = { thermal: 4300e6, electric: 1600e6 };
export const YEAR = 365 * 86400, afterheat = (t, T = YEAR) => 0.0622 * (t ** -0.2 - (t + T) ** -0.2);
export const boilOff = P => P / (4190 * 80 + 2.257e6);   // kg of water in a second that a power P heats from 20 to 100 degrees and boils away
export const DELAYED = { groups: [[0.000215, 0.0124], [0.001424, 0.0305], [0.001274, 0.111], [0.002568, 0.301], [0.000748, 1.14], [0.000273, 3.01]], life: 1e-4 };   // uranium-235: share and decay constant (1/s) of the six groups
export const BETA = DELAYED.groups.reduce((s, g) => s + g[0], 0);
export const prompt = (rho, t, { life } = DELAYED) => Math.exp((rho * t) / life);
export const inhour = (T, { groups, life } = DELAYED) => life / T + groups.reduce((s, [b, l]) => s + b / (1 + l * T), 0);   // the step in k that gives growth by a factor e in T seconds
export function kinetics({ rho = 0.001, feedback = 0, lag = 8, tEnd = 60, groups = DELAYED.groups, life = DELAYED.life } = {}) {
  const dt = 0.01, ys = [[1, 0]], B = groups.reduce((s, g) => s + g[0], 0); let n = 1, c = groups.map(([b, l]) => b / (l * life)), h = 0;   // power, parents of the late neutrons, warmth above the start; implicit steps
  for (let i = 0; i < tEnd / dt; i++) { h += (dt * (n - 1 - h)) / lag; const r = rho - feedback * h; let up = n, down = 1 - (dt * (r - B)) / life; groups.forEach(([b, l], j) => { up += (dt * l * c[j]) / (1 + dt * l); down -= (dt * dt * l * b) / (life * (1 + dt * l)); }); n = up / down; c = c.map((v, j) => (v + (dt * groups[j][0] * n) / life) / (1 + dt * groups[j][1])); ys.push([n, h]); }
  const sol = { dt, t0: 0, ys }; return { at: t => at(sol, t)[0], end: n, when: v => ys.findIndex(y => y[0] >= v) * dt };
}
