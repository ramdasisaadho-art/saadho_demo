import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{caps-given,packet-given-wide,serving-wide}.jpg', '/assets/photos/{ashram-hall,pouring}-wide.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The page's one photograph: a packet passes from a volunteer's hands to two children. The first screen is close to the gift; the whole of it, with the one
 * who gives, is the picture of what follows (ease-third.css has where everything in it lies).
 */
export const GIVING = photo('seva-caps-given');

/** The photograph of each thing one can give to, by the slide's key: it lies over the page's own while it is chosen (ease-third-camera.css). */
export const CAUSES = {
  winter: photo('seva-packet-given-wide'),
  annadanam: photo('seva-serving-wide'),
  ashram: photo('ashram-hall-wide'),
  monthly: photo('pouring-wide'),
};
