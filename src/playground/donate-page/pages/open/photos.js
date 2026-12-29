import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{seva,glimpses}/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed, lib/images.js), in
 * several widths; the playground draws in the browser, and has the one file.
 * at:    how it is cut on the page (object-position), on a phone;  wide: the same on a laptop
 * opened: how it is cut once it is open (layer/OpenStory.jsx);  leads: on a phone, where it is the first of the slides, and so the large one
 */
const photo = (name, at, { wide = at, opened = at, leads = at } = {}) => {
  const { file, alt } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, at, wide, opened, leads };
};

/** One frame's cut of it: `at`, `wide` or `opened`. */
export const cut = (one, frame) => ({ ...one, position: one[frame] });

/** The first screen, by the slide's key. */
export const SLIDES = {
  winter: photo('winter-smile', '50% 24%', { wide: '34% 30%', opened: '42% 20%' }),
  annadanam: photo('seva-meal-row', '50% 72%', { wide: '50% 66%', opened: '50% 60%', leads: '50% 52%' }),
  ashram: photo('ashram-hall', '66% 46%', { wide: '66% 40%', opened: '64% 40%' }),
  monthly: photo('seva-moment-wa0056', '50% 36%', { wide: '50% 37%', opened: '50% 46%' }),
};

export const POWER = photo('folded-hands-close', '7% 50%', { wide: '17% 50%' });
export const THANKS = photo('folded-hands-close', '10% 50%', { wide: '30% 24%' });

/** The two streams, in the words' order. */
export const STREAMS = [
  photo('garden-satsang', '68% 40%', { opened: '66% 30%' }),
  photo('seva-cloth', '40% 40%', { opened: '42% 30%' }),
];

export const GRAIN = photo('seva-meal-hands', '12% 50%', { wide: '20% 50%' });

export const WINTER = {
  gift: photo('seva-moment-8520', '37% 40%', { wide: '40% 40%', opened: '100% 20%' }),
  cards: [photo('winter-caps', '40% 40%'), photo('winter-socks', '50% 50%')],
};

export const NITYA = photo('seva-moment-wa0056', '50% 100%', { wide: '50% 60%' });

/** The five fires by their emblem's name, the wide one first. */
export const FIRES = [
  ['sangha', photo('glimpse-seekers', '50% 30%')],
  ['guru', photo('glimpse-bliss', '40% 40%')],
  ['sadhana', photo('inner-preparation', '26% 40%')],
  ['seva', photo('seva-walkers', '30% 60%')],
  ['isht', photo('glimpse-garlanded', '62% 60%')],
];

export const PRAYER = photo('receiving', '62% 30%', { wide: '50% 24%' });
