import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{packet-given,kit-caps}.jpg', '/assets/photos/sangha/{eyes-closed,food-seva}.jpg', '/assets/photos/{ashram-hall,kalash-drop}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * What is given: the first screen's own photograph (`page`), and that of each thing one can give to, by the slide's key. Each is the photograph as it was
 * taken, and stands in the lit part of the window only. Where each is held: ease-fifth-first.css.
 */
export const SCENES = {
  page: photo('seva-packet-given'),
  winter: photo('seva-kit-caps'),
  annadanam: photo('food-seva'),
  ashram: photo('ashram-hall'),
  monthly: photo('kalash-drop'),
};

/** The one who gives: she sits in the shade under the words of the first screen, and stays beside all that the next section says. */
export const GIVER = photo('sangha-eyes-closed');
