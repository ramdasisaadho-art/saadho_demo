import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{seva-serving,beyond-cities,seva-walk-by-night,seva-circle,winter-packet,seva-meal}.{jpg,webp}',
    '/assets/photos/{ashram-hall,garden-satsang,receiving,pouring}.jpg',
    '/assets/photos/glimpses/offering.jpg',
    '/assets/photos/sangha/greeting.jpg',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. `position` frames it as this page does, `narrow` on a phone.
 * On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
function photoOf(name, position, narrow = position) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { ...about, name, src, width, height, position, narrow };
}

/** What one gives to, in one photograph each: small in the choice and in the bar, large as the thanks. Never of a child: they stand beside an amount. */
export const CAUSE_PHOTOS = {
  annadanam: photoOf('seva-serving', '50% 0%', '46% 0%'),
  winter: photoOf('seva-beyond-cities', '60% 50%', '62% 50%'),
  ashram: photoOf('ashram-hall', '62% 40%', '66% 40%'),
  general: photoOf('garden-satsang', '62% 30%', '61% 30%'),
};

/** Those one goes by, beside the ones above. */
export const SCENE_PHOTOS = {
  meal: photoOf('seva-meal', '100% 50%'),
  packet: photoOf('winter-packet', '40% 30%', '17% 40%'),
  monthly: photoOf('seva-walk-by-night', '50% 14%', '50% 100%'),
};

/** What giving does, one for each of its four lines. */
export const POWER_PHOTOS = [
  photoOf('receiving', '60% 20%', '62% 30%'),
  photoOf('glimpse-offering', '60% 62%'),
  photoOf('pouring', '40% 30%', '46% 30%'),
  photoOf('sangha-greeting', '50% 40%', '46% 40%'),
];

export const CIRCLE = photoOf('seva-circle', '50% 60%');
