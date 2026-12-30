import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{hero-winter-drive-1,kit-caps,seva-serving}.jpg', '/assets/photos/{ashram-hall,kalash-drop}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The page's one photograph: the one who gives and the one who is given to, in one shawl. First in the shade, then in the light. */
export const GIVER = photo('seva-winter-drive');

/** The photograph of each thing one can give to, by the slide's key. How each stands in its place: ease-sixth-first.css. */
export const SCENES = {
  winter: photo('seva-kit-caps'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('kalash-drop'),
};
