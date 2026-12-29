import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{seva,glimpses}/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed, lib/images.js), in
 * several widths; the playground draws in the browser, and has the one file.
 * at:     how it is cut (object-position);  narrow: the same where it stands in a narrow frame, on a phone
 * tall:   on a phone it is laid so many times as high as its place, whose foot it stands on: so what is low in it comes higher
 * hangs:  and then from its head, so that what is at its right goes further to the right
 * whole:  on a phone it fills its place, and doesn't dissolve at its foot
 * beside: how much of a wide place it lies over, at the right, dissolving into the dark at its left: a small one, or one whose left the words need
 */
const photo = (name, at, { narrow = at, tall, hangs = false, whole = false, beside } = {}) => {
  const { file, alt } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, at, narrow, tall, hangs, whole, beside };
};

/** The first screen, by the slide's key; `general` is the one of an offering for everything, given once. */
export const SLIDES = {
  winter: photo('seva-beyond-cities', '50% 62%', { narrow: '60% 100%', tall: 1.3 }),
  annadanam: photo('seva-meal-row', '50% 50%', { narrow: '50% 46%', beside: '64%' }),
  ashram: photo('ashram-hall', '50% 60%', { narrow: '62% 50%' }),
  monthly: photo('pouring', '50% 26%', { narrow: '0% 50%', tall: 1.2, hangs: true, beside: '78%' }),
};
SLIDES.general = SLIDES.monthly;

/** What the first screen comes to as one is thanked; a cause that isn't here keeps its own. */
export const THANKS = { winter: photo('winter-smile', '50% 12%', { narrow: '44% 30%', whole: true }) };

export const POWER = {
  hands: photo('folded-hands-close', '30% 40%'),
  // In the words' order
  gifts: [
    photo('glimpse-offering', '62% 24%'),
    photo('winter-packet', '8% 50%'),
    photo('seva-moment-wa0056', '100% 60%'),
    photo('seva-ghat-close', '78% 50%'),
  ],
};

/** The two halves: each one's own photograph, by its first name, then what the others bring. */
export const STREAMS = [
  [photo('garden-satsang', '56% 40%'), photo('nav-teachings', '29% 50%'), photo('seva-tree', '46% 40%')],
  [photo('ashram-hall', '60% 50%'), photo('seva-meal-row', '50% 90%')],
];

export const WINTER = {
  shawl: photo('seva-winter-drive', '34% 30%'),
  cards: [photo('winter-caps', '40% 40%'), photo('winter-socks', '50% 50%')],
};

export const NITYA = photo('abhishekam', '50% 22%');

/** The five fires, in the words' order. */
export const FIRES = [
  photo('glimpse-garlanded', '58% 60%'),
  photo('glimpse-bliss', '44% 30%'),
  photo('inner-preparation', '0% 22%'),
  photo('glimpse-seekers', '50% 24%'),
  photo('seva-cloth', '40% 40%'),
];

export const PRAYER = photo('receiving', '60% 30%');
