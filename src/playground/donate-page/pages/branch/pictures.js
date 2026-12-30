import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import gold from '/assets/paintings/dana-branch.webp';
import spring from '/assets/paintings/dana-branch-spring.webp';
import grows from './maps/grows.webp?url';
import growsSpring from './maps/grows-spring.webp?url';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/ashram-hall.jpg', '/assets/photos/sangha/food-seva.jpg', '/assets/photos/glimpses/offering.jpg', '/assets/photos/seva/{moment-8509,hero-winter-drive-1}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photographs of the first screen, by the cause's key; `all` stands there while none is chosen. The branch lies over the upper left of each.
 *   closer   how much of what lies about its subject is cut off (1: nothing)
 *   from     the place that stays where it is as it comes closer
 *   position what is seen of it (object-position)
 */
export const PHOTOS = {
  // (from the foot up: over the volunteer's shoulder half a face is in the photograph)
  all: { photo: photo('seva-moment-8509'), position: '41% 50%', closer: 1.11, from: '50% 100%' },
  winter: { photo: photo('seva-winter-drive'), position: '50% 34%', closer: 1, from: '50% 50%' },
  annadanam: { photo: photo('food-seva'), position: '50% 60%', closer: 1, from: '50% 50%' },
  ashram: { photo: photo('ashram-hall'), position: '66% 50%', closer: 1.12, from: '60% 40%' },
  monthly: { photo: photo('glimpse-offering'), position: '50% 33%', closer: 1, from: '50% 50%' },
};

/** The branch in its two seasons; `grows`: when paint comes where (maps/make.mjs). */
export const BRANCH = {
  gold: { painting: gold, grows },
  spring: { painting: spring, grows: growsSpring },
};
