import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{seva,glimpses}/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed, lib/images.js), in
 * several widths; the playground draws in the browser, and has the one file.
 * position: how it is cut (object-position)
 */
const photo = (name, position) => {
  const { file, alt } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, position };
};

/** The cards of the first screen, by the slide's key; the same is seen at the thanks. `general` is an offering for everything, given once. */
export const SLIDES = {
  winter: photo('seva-hero-8507', '47% 30%'),
  annadanam: photo('seva-meal-row', '50% 48%'),
  ashram: photo('ashram-hall', '60% 40%'),
  monthly: photo('seva-moment-wa0056', '50% 72%'),
};
SLIDES.general = photo('receiving', '60% 30%');

/** The one photograph that is wider than a phone. */
export const WAY = photo('seva-moment-8551', '0% 62%');

/** The two streams, in the words' order; the first of each is the large one. */
export const STREAMS = [
  [photo('garden-satsang', '56% 40%'), photo('books-by-lamplight', '30% 50%'), photo('nav-teachings', '42% 80%')],
  [photo('seva-tree', '60% 50%'), photo('seva-meal-hands', '30% 60%')],
];

export const GRAIN = photo('seva-meal', '0% 40%');

export const WINTER = {
  large: photo('winter-packet', '20% 30%'),
  small: [photo('winter-caps', '40% 40%'), photo('winter-socks', '40% 50%')],
};

export const NITYA = photo('seva-moment-wa0056', 'var(--at)');

/** The five fires, by name. */
export const FIRES = {
  Ishta: photo('glimpse-garlanded', '58% 60%'),
  Guru: photo('glimpse-bliss', '44% 30%'),
  Sadhana: photo('inner-preparation', '32% 40%'),
  Sangha: photo('glimpse-seekers', '50% 14%'),
  Seva: photo('seva-cloth', '46% 40%'),
};

export const PRAYER = photo('receiving', '60% 30%');
