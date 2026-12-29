import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{seva,glimpses}/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed,
 * lib/images.js), in several widths and with its size; the playground draws in the browser, and has the one file.
 * at:     what of it is in the middle of its frame, across and down (0 to 1)
 * more:   for one that moves (flight.js): its `size` in px; `keep`, what no frame may cut (a face): left, top, right, bottom;
 *         `narrow: { under, within }`: in a frame narrower than that (width by height), only this part of it
 */
const photo = (name, at, more) => {
  const { file, alt } = ABOUT[name];
  return { name, src: FILES[`/assets/${file}`], alt, at, position: at.map((share) => `${share * 100}%`).join(' '), ...more };
};

export const PHOTOS = {
  smile: photo('winter-smile', [0.5, 0.46], { size: [1552, 1067], keep: [0.3, 0.1, 0.56, 0.52] }),
  meal: photo('seva-meal-row', [0.5, 0.5], { size: [512, 716], keep: [0, 0.29, 1, 0.62], narrow: { under: 0.62, within: [0.545, 0, 1, 1] } }),
  hall: photo('ashram-hall', [0.55, 0.55], { size: [2560, 1707] }),
  pouring: photo('pouring', [0.56, 0.42], { size: [2560, 1707], keep: [0.27, 0.08, 0.53, 0.5] }),
  dust: photo('glimpse-offering', [0.62, 0.48], { size: [1707, 2560] }),
  // (less of the pale sky where it is not wide)
  walkers: photo('seva-beyond-cities', [0.53, 0.66], { size: [2000, 1333], keep: [0.36, 0.4, 0.7, 0.84], narrow: { under: 1.4, within: [0.2, 0.2, 0.86, 1] } }),
  shawl: photo('seva-winter-drive', [0.44, 0.36], { size: [930, 1080], keep: [0.19, 0.15, 0.67, 0.46] }),
  packet: photo('winter-packet', [0.4, 0.42], { size: [1184, 1067], keep: [0.12, 0.12, 0.4, 0.52] }),
  kalash: photo('abhishekam-kalash', [0.45, 0.4], { size: [947, 1502] }),
  receiving: photo('receiving', [0.6, 0.3], { size: [1600, 1067], keep: [0.4, 0.02, 0.9, 0.52] }),
};

/** The slides of the first screen, by their key. */
export const SLIDES = { winter: PHOTOS.smile, annadanam: PHOTOS.meal, ashram: PHOTOS.hall, monthly: PHOTOS.pouring };

/** What one can give to, by its key (giving.js). No face of someone who is helped stands beside an amount: for Winter Seva those who go out. */
export const CAUSES = { winter: PHOTOS.walkers, annadanam: PHOTOS.meal, ashram: PHOTOS.hall, general: PHOTOS.pouring };

/** At the thanks, by the same keys. */
export const THANKS = { ...CAUSES, winter: PHOTOS.smile };

/** The slide that shows a cause. */
export const slideOf = (cause) => (cause === 'general' ? 'monthly' : cause);

/** The four gifts of the inner power, in the order of the words. */
export const GIFTS = [PHOTOS.dust, PHOTOS.meal, PHOTOS.walkers, PHOTOS.shawl];

/** The two streams, by group and item, in the order of the words. wide: its share of the row. */
export const STREAMS = [
  [
    { photo: photo('garden-satsang', [0.52, 0.42]), wide: 1.5 },
    { photo: photo('nav-teachings', [0.45, 0.6]), wide: 1.08 },
    { photo: photo('seva-tree', [0.62, 0.45]), wide: 1.2 },
  ],
  [
    { photo: photo('ashram-courtyard', [0.45, 0.6]), wide: 1.45 },
    { photo: photo('seva-meal-hands', [0.5, 0.5]), wide: 1.1 },
  ],
];

export const WINTER = [photo('winter-caps', [0.4, 0.4]), photo('winter-socks', [0.5, 0.5])];

/** The five fires, in the order of the words. shape: width by height; the frame of each has its photograph's own, so that no face is cut. */
export const FIRES = [
  { photo: photo('glimpse-garlanded', [0.62, 0.6]), shape: 1.4 },
  { photo: photo('glimpse-bliss', [0.44, 0.35]), shape: 1.33 },
  { photo: photo('inner-preparation', [0.4, 0.3]), shape: 1.33 },
  { photo: photo('glimpse-seekers', [0.5, 0.5]), shape: 1.5 },
  { photo: photo('seva-cloth', [0.4, 0.4]), shape: 1.4 },
];
