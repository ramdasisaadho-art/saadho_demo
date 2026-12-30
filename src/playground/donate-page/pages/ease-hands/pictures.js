import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/{offering-hand,kalash-drop,ashram-hall}.jpg', '/assets/photos/seva/{moment-8551,seva-serving,shawl-light}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The first screen's own photograph (`page`), and that of each thing one can give to, by the slide's key. How each stands in the window: scene.css. */
export const SCENES = {
  page: photo('offering-hand'),
  winter: photo('seva-moment-8551'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('kalash-drop'),
};

/** Where what falls from the hand arrives: a shawl round two people, the one who gives and the one who is given to. */
export const SHAWL = photo('seva-shawl-light');
