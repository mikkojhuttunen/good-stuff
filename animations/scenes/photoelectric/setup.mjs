// Shared by the clips: the metal, the lights and their colours.
import { METALS, kinetic } from '../../engine/physics/photoelectric.mjs';
export const W = METALS.potassium, RED = 650, GREEN = 520, BLUE = 470, VIOLET = 400, left = nm => kinetic(nm, W);
export const dash = (k, a, b) => 'stroke-dasharray="' + a * k + ' ' + b * k + '"';
