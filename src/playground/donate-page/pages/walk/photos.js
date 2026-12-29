import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{seva,flow,glimpses}/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed,
 * lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 * position: how it is cut (object-position). Across counts where it stands upright, down where it lies: so one says both, and a photograph
 *           that grows from a low frame into the high one of the form never jumps
 * tall:     only the top of it is seen: it is laid this many times as high as its frame, and the frame cuts off the rest
 * wide:     the same across: only its left is seen
 */
const photo = (name, position, { tall, wide } = {}) => {
  const { file, alt } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, position, tall, wide };
};

export const PHOTOS = {
  // What one can give to: the slides, and the form
  grass: photo('seva-beyond-cities', '58% 70%'),
  // (without the one close by at its right, so that a low band still holds whole faces)
  meal: photo('seva-meal', '70% 41%', { wide: 1.32 }),
  hall: photo('ashram-hall', '60% 55%'),
  tree: photo('seva-tree', '54% 45%'),
  dust: photo('glimpse-offering', '60% 42%'),
  // (its foot has a child, who is not for this page until the owner has said so)
  shawl: photo('seva-winter-drive', '33% 23%', { tall: 1.8 }),
  // The path of Winter Seva
  ghat: photo('seva-moment-ghat-shawl', '40% 55%'),
  river: photo('seva-moment-wa0056', '50% 50%'),
  walkers: photo('seva-walkers', '50% 60%'),
  // The other sections
  satsang: photo('satsang-hero', '45% 30%'),
  courtyard: photo('ashram-courtyard', '45% 60%'),
  hands: photo('gurudev-folded-hands', '50% 40%'),
};

/** The slide of the hero, by its key: the photograph one gives out of. */
export const SLIDES = { winter: PHOTOS.grass, annadanam: PHOTOS.meal, ashram: PHOTOS.hall, monthly: PHOTOS.tree };

/** What one can give to, by its key (giving.js), as the form shows it when one comes from no photograph of it. */
export const CAUSES = { winter: PHOTOS.shawl, annadanam: PHOTOS.meal, ashram: PHOTOS.hall, general: PHOTOS.dust };

/** Seekers' moments: the gallery of the five fires. */
export const MOMENTS = [
  photo('seva-cloth', '30% 40%'),
  photo('flow-kirtan', '50% 40%'),
  photo('garden-satsang', '58% 40%'),
  photo('seva-field', '48% 40%'),
  photo('flow-celebration', '50% 60%'),
  photo('glimpse-garlanded', '58% 50%'),
  photo('flow-awakening', '40% 40%'),
  photo('glimpse-seekers', '45% 30%'),
];
