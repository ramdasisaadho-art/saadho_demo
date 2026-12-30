import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/seva/{caps-given,seva-serving,shawl-light}.jpg', '/assets/photos/{ashram-hall,pouring}.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The leaves of the screen, by the slide's key: one whole photograph for each thing one can give to. Narrow, a leaf shows the gift; open, it shows who gives it, or
 * where it goes. How each stands in its leaf: ease-leaves-photos.css.
 */
export const LEAVES = {
  winter: photo('seva-caps-given'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('pouring'),
};

/** What every gift turns out to be: a shawl round two people, the one who gives and the one who is given to. */
export const GIVER = photo('seva-shawl-light');
