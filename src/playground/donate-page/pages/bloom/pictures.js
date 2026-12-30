import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import gold from '/assets/paintings/dana-marigold-gold.webp?url';
import saffron from '/assets/paintings/dana-marigold-saffron.webp?url';
import leaf from '/assets/paintings/dana-leaf.webp';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/ashram-courtyard.jpg', '/assets/photos/sangha/food-seva.jpg', '/assets/photos/glimpses/offering.jpg', '/assets/photos/seva/hero-winter-drive-1.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photographs of what one can give to, by the cause's key. The leaf lies over the lower right corner of each.
 *   position what is seen of it (object-position)
 *   closer   how much of what lies about its subject is cut off (1: nothing);  from: the place that stays where it is as it comes closer
 */
export const PHOTOS = {
  // (a child's hair at its lower left is cut off)
  winter: { photo: photo('seva-winter-drive'), position: '50% 0%', closer: 1.3, from: '58% 0%' },
  annadanam: { photo: photo('food-seva'), position: '50% 42%', closer: 1, from: '50% 50%' },
  ashram: { photo: photo('ashram-courtyard'), position: '42% 50%', closer: 1.04, from: '45% 60%' },
  monthly: { photo: photo('glimpse-offering'), position: '50% 11%', closer: 1, from: '50% 50%' },
};

/** The offering, painted (paint/make.mjs): the leaf, and the rings of each marigold, one beside the other. */
export const LEAF = leaf;
export const MARIGOLDS = { gold, saffron };

/** The four flowers that are the four gifts, in their order: which marigold, and how it lies (degrees). */
export const FOUR = [
  { hue: 'saffron', turn: 0 },
  { hue: 'gold', turn: 74 },
  { hue: 'saffron', turn: 131 },
  { hue: 'gold', turn: 208 },
];
