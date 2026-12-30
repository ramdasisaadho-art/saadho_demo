import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/seva/{kit-caps,seva-serving,caps-given-wide,serving-wide,shawl-light}.jpg', '/assets/photos/{ashram-hall,ashram-hall-wide,abhishekam-kalash,pouring-wide}.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** What the first screen is made of: an upright piece of a photograph for each thing one can give to, by the slide's key. How each stands in its leaf: ease-second-leaves.css. */
export const LEAVES = {
  winter: photo('seva-kit-caps'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('abhishekam-kalash'),
};

/** The whole photograph of each, which its leaf opens to once it is chosen. How each stands in the window: ease-second-scene.css. */
export const SCENES = {
  winter: photo('seva-caps-given-wide'),
  annadanam: photo('seva-serving-wide'),
  ashram: photo('ashram-hall-wide'),
  monthly: photo('pouring-wide'),
};

/** What every gift turns out to be: a shawl round two people, the one who gives and the one who is given to. */
export const GIVER = photo('seva-shawl-light');
