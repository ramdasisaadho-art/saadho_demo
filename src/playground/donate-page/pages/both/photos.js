import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{seva,glimpses}/*.{jpg,webp}'], { eager: true, import: 'default' });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it; `position` frames it as this page does. On the site a section's `read` hands it
 * over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
function photo(name, position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position };
}

/** The two who smile: the first photograph, the one the page comes back to, and the one of the thanks. */
export const TWO = photo('seva-winter-drive', 'var(--two, 50% 40%)');

/** The first screen, by the slide's key. */
export const SLIDES = {
  winter: TWO,
  annadanam: photo('seva-meal', 'var(--meal, 0% 50%)'),
  ashram: photo('ashram-hall', '60% 40%'),
  monthly: photo('seva-moment-wa0056', '50% 70%'),
};

/** The two streams, in the words' order: each framed round what one sees of it when it is narrow. */
export const STREAMS = [photo('garden-satsang', '61% 40%'), photo('ashram-hall', '58% 50%')];

export const GRAIN = photo('seva-meal-row', '50% 50%');

export const WINTER = {
  given: photo('seva-moment-8520', 'var(--given)'),
  cards: [photo('winter-caps', '40% 40%'), photo('winter-socks', '50% 50%')],
};

export const NITYA = photo('seva-moment-wa0056', '50% 0%');

/** The five fires, by their names in the words. */
export const FIRES = {
  Ishta: photo('glimpse-garlanded', '62% 60%'),
  Guru: photo('glimpse-bliss', '40% 30%'),
  Sadhana: photo('inner-preparation', '42% 40%'),
  Sangha: photo('glimpse-seekers', '50% 30%'),
  Seva: photo('seva-cloth', '55% 40%'),
};

export const PRAYER = photo('receiving', '62% 0%');
