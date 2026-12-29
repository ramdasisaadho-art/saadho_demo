import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/seva/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed,
 * lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 * beside: the part of it that is seen in the pane, which is upright;  over: in the wide place over the words, on a phone (object-position)
 */
const photo = (name, beside, over) => {
  const { file, alt } = ABOUT[name];
  return { src: FILES[`/assets/${file}`], alt, beside, over };
};

/** What stands beside each part of the page, in the page's order. The video's place is among them (BesidePane.jsx). */
export const PHOTOS = {
  hero: photo('seva-beyond-cities', '46% 50%', '56% 70%'),
  why: photo('seva-tree', '54% 40%', '50% 30%'),
  sadhana: photo('seva-ghat-close', '86% 50%', '50% 8%'),
  ways: photo('seva-moment-8551', '13% 50%', '30% 60%'),
  ashram: photo('ashram-courtyard', '49% 50%', '50% 70%'),
  city: photo('seva-moment-wa0056', '50% 80%', '50% 62%'),
  home: photo('nav-teachings', '47% 50%', '44% 78%'),
};

/** Where a role is done, in the order they are told: by how near one is to the ashram. Each has its photograph. */
export const PLACES = ['ashram', 'city', 'home'];
