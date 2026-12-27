// Writes characters.json from the cue list of the scene, plus the title and closing slides of the deck.
import { writeFileSync } from 'node:fs';
import { CHARACTERS, PLACE } from '../characters.mjs';
export const deck = { fps: 25, scenes: { start: { character: 'miniman', ...PLACE, cues: [{ kind: 'walk_on', side: 'r', duration: 3.2 }, { kind: 'introduce' }] }, ...CHARACTERS, end: { character: 'miniman', ...PLACE, cues: [{ kind: 'satisfaction' }] } } };
if (process.argv.includes('--write')) writeFileSync(new URL('./characters.json', import.meta.url), JSON.stringify(deck, null, 1) + '\n');
