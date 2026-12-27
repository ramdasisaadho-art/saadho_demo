import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAGES } from '../../playground/tools/places.js';
import { isPart } from './form.js';

/**
 * Whether there is such a part of the site: one of places.js, or a word of a component's own, which makes a part by being said
 * (playground/tools/pieces.js, homesOf). Those are looked up only where places.js hasn't it.
 */
export const partsKnown = (root) => (said) => isPart(said) || saidByPieces(join(root, 'src/playground')).has(said);

function saidByPieces(folder) {
  const pieces = (existsSync(folder) ? readdirSync(folder) : []).filter((name) => existsSync(join(folder, name, 'piece.jsx')));
  const words = pieces.flatMap((name) => {
    const said = readFileSync(join(folder, name, 'piece.jsx'), 'utf8').match(/^ {2}part: ([^\n]*)/m)?.[1];
    // One that doesn't say is a part by its folder's name
    return said ? [...said.matchAll(/'([^']+)'|"([^"]+)"/g)].map(([, one, other]) => one ?? other) : [name[0].toUpperCase() + name.slice(1).replaceAll('-', ' ')];
  });
  return new Set(words.map((word) => (word.includes('/') && Object.hasOwn(PAGES, word.split('/')[0]) ? word : `every/${word}`)));
}
