// Numbers shared by the clips: three invented cars. kWh, km, kW, kWh per 100 km.
import { distance, chargeHours, kmPerHour, forces, steady, journey } from '../../engine/physics/driving.mjs';
export const CARS = [{ size: 'small', E: 40, c: 15 }, { size: 'medium', E: 65, c: 18 }, { size: 'large', E: 90, c: 21 }], WINTER = 1.2, LAPLAND = 800;
export const range = (i, w = 1) => distance(CARS[i].E, CARS[i].c * w);
export const POWERS = [2.3, 11, 50, 100], NEED = 0.7 * CARS[1].E, minutes = P => 60 * chargeHours(NEED, P), gained = P => kmPerHour(P, CARS[1].c), PLATE = 2;
// The ski holiday: 800 km in the cold, 80 km/h on average, 50 kW, from 10 to 80 %.
export const TRIPS = CARS.map(c => journey({ E: c.E, c: c.c * WINTER, D: LAPLAND, P: 50, v: 80 }));
export const ROAD = { m: 1900, crr: 0.01, cda: 0.65, eta: 0.85, aux: 0.5 }, at = kmh => { const s = steady({ kmh, ...ROAD }); return { ...s, km: distance(CARS[1].E, s.total), ...{ F: forces({ v: kmh / 3.6, ...ROAD }) } }; };
