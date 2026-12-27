import test from 'node:test';
import assert from 'node:assert/strict';
import { car, station, cable, hotplate, SIZES, portOf, wheelTurn } from './car.mjs';
import { palette, BASE } from './core.mjs';
const o = { ...BASE, palette: 'bench', style: 'plain' }, clean = s => assert.doesNotMatch(s, /NaN|undefined|Infinity/);
test('all sizes draw cleanly, whole and cut, light and dark', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p); for (const size of Object.keys(SIZES)) for (const cut of [false, true]) clean(car(P, o, { x: 5, y: 5, size, cut, level: 0.4, turn: 1 })); clean(station(P, o, { x: 0, y: 0, label: '100 kW' }) + cable(P, o, [0, 0], [50, 50]) + hotplate(P, o, { x: 0, y: 0, on: 0.5 })); } });
test('the port is on the body and wheels roll without slipping', () => { for (const s of Object.keys(SIZES)) assert.ok(Math.abs(portOf(s)[0]) < SIZES[s].L / 2); assert.ok(Math.abs(wheelTurn(2 * Math.PI * 36, 1) - 2 * Math.PI) < 1e-9); });
