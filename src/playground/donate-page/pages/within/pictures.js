import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{moment-8509,seva-serving}.jpg', '/assets/photos/{ashram-hall,pouring}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photograph of each thing one can give to, by the slide's key. All in parts of the photograph, across then down:
 *   wide, tall  what stands in the middle of the first screen, on a wide window and on a tall one
 *   near        how much closer than filling the window it stands there, where its subject would lie under the words
 *   heart       what stands in the middle of the circle: where the giving happens
 *   share       how much of the photograph's height the circle holds
 */
export const PICTURES = {
  winter: { photo: photo('seva-moment-8509'), wide: [0.5, 0.36], tall: [0.6, 0.62], heart: [0.61, 0.43], share: 0.86 },
  annadanam: { photo: photo('seva-serving'), wide: [0.4, 0.52], tall: [0.56, 0.6], near: 1.22, heart: [0.55, 0.55], share: 0.72 },
  ashram: { photo: photo('ashram-hall'), wide: [0.5, 0.56], tall: [0.6, 0.6], heart: [0.58, 0.64], share: 0.62 },
  monthly: { photo: photo('pouring'), wide: [0.5, 0.42], tall: [0.47, 0.62], heart: [0.55, 0.5], share: 0.86 },
};
