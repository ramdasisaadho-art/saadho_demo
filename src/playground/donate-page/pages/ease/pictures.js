import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{moment-8520,beyond-cities,seva-serving,shawl-light}.{jpg,webp}', '/assets/photos/{ashram-hall,pouring}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The first screen's own photograph (`page`), and that of each thing one can give to, by the slide's key. How each stands in the window: scene.css. */
export const SCENES = {
  page: photo('seva-moment-8520'),
  winter: photo('seva-beyond-cities'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('pouring'),
};

/** What the gift turns out to be: a shawl round two people, the one who gives and the one who is given to. */
export const GIVER = photo('seva-shawl-light');
