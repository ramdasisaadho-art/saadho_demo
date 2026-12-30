import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{moment-8509,seva-serving}.jpg', '/assets/photos/glimpses/offering.jpg', '/assets/photos/{ashram-hall,pouring}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The page's own photograph (`page`: a hand that gives, before anything is chosen) and that of each thing one can give to, by the slide's key.
 * All in parts of the photograph, across then down:
 *   wide, tall  what stands in the middle of the first screen, on a wide window and on a tall one
 *   near        how much closer than filling the window it stands there on a wide window, where its subject would lie under the words
 *   heart       what stands in the middle of the picture at rest: where the giving happens
 *   share       how much of the photograph's height the picture at rest holds
 */
export const PICTURES = {
  page: { photo: photo('glimpse-offering'), wide: [0.5, 0.4], tall: [0.58, 0.45], heart: [0.58, 0.42], share: 0.6 },
  winter: { photo: photo('seva-moment-8509'), wide: [0.5, 0.36], tall: [0.6, 0.62], heart: [0.52, 0.5], share: 0.94 },
  annadanam: { photo: photo('seva-serving'), wide: [0.4, 0.52], tall: [0.56, 0.6], near: 1.22, heart: [0.55, 0.54], share: 0.84 },
  ashram: { photo: photo('ashram-hall'), wide: [0.5, 0.56], tall: [0.6, 0.6], heart: [0.58, 0.58], share: 0.96 },
  monthly: { photo: photo('pouring'), wide: [0.36, 0.47], near: 1.25, tall: [0.45, 0.66], heart: [0.54, 0.52], share: 0.92 },
};
