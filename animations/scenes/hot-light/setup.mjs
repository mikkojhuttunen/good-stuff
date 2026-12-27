// An iron bar at 20, 500, 800 and 1200 °C; filament 2700 K; skin 33 °C in a room of 20 °C; Betelgeuse, the Sun and Rigel.
import { ZERO } from '../../engine/physics/thermal.mjs';
export const BAR = [20, 500, 800, 1200], SUN = 5772, LAMP = 2700, SKIN = 33 + ZERO, ROOM = 20 + ZERO, AREA = 1.7, STARS = [3500, SUN, 12100];
export const lg = Math.log10, step = (s, stops, times) => { let v = stops[0]; times.forEach(([a, b], i) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))); v += (stops[i + 1] - stops[i]) * u * u * (3 - 2 * u); }); return v; };
export const range = (a, b, n = 160) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
