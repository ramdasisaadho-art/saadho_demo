import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import caps from './maps/caps.webp?url';
import circle from './maps/circle.webp?url';
import food from './maps/food.webp?url';
import gift from './maps/gift.webp?url';
import hands from './maps/hands.webp?url';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/folded-hands-close.jpg', '/assets/photos/sangha/{food-seva,fire-circle}.jpg', '/assets/photos/seva/{moment-8509,kit-caps}.jpg'], { eager: true, import: 'default' });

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
 *   goes     how its warmth begins, where it isn't as the first screen has it (warmth.js, go)
 *   level    how bright its warm light may be
 */
export const PICTURES = {
  food: { photo: photo('food-seva'), map: food, breaths: [], level: 1, goes: { first: { ms: 6000, after: 600 }, whole: { ms: 3800, after: 4000, swell: true } } },
  circle: { photo: photo('fire-circle'), map: circle, breaths: [], level: 1, goes: { first: { ms: 5800, after: 500 }, whole: { ms: 4200, after: 4400, swell: true } } },
  // Beyond the girl it grows only a little warmer
  gift: { photo: photo('seva-moment-8509'), map: gift, breaths: [], level: 0.97, goes: { first: { ms: 5200, after: 500 }, whole: { ms: 5600, after: 2600, swell: true, to: 0.85 } } },
  caps: { photo: photo('seva-kit-caps'), map: caps, breaths: [], level: 1, goes: { first: { ms: 6200, after: 600 }, whole: { ms: 3800, after: 4200, swell: true } } },
  hands: { photo: photo('folded-hands-close'), map: hands, breaths: [], level: 1, goes: { first: { ms: 6400, after: 600 }, whole: { ms: 3800, after: 4200, swell: true } } },
};
