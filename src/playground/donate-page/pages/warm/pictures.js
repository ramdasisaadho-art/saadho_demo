import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import annadanam from './maps/annadanam.webp?url';
import ashram from './maps/ashram.webp?url';
import monthly from './maps/monthly.webp?url';
import winter from './maps/winter.webp?url';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/ashram-hall.jpg', '/assets/photos/seva/{hero-winter-drive-1,winter-cold,seva-meal,seva-meal-cold,moment-wa0056}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photographs by the slide's key, each with how warmth goes through it (`map`: maps/make.mjs).
 *   cold     the same in its cold light, for the one that opens the page: it is there before the canvas is
 *   breaths  where somebody breathes, [across, down] in parts of the photograph
 *   level    how bright its warm light may be
 */
export const PICTURES = {
  winter: { photo: photo('seva-winter-drive'), cold: photo('winter-seva-cold'), map: winter, breaths: [[0.475, 0.325], [0.212, 0.42]], level: 0.94 },
  annadanam: { photo: photo('seva-meal'), cold: photo('seva-meal-cold'), map: annadanam, breaths: [], level: 0.9 },
  ashram: { photo: photo('ashram-hall'), map: ashram, breaths: [], level: 0.86 },
  monthly: { photo: photo('seva-moment-wa0056'), map: monthly, breaths: [], level: 0.96 },
};
