import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{packet-given-wide,caps-given-wide,serving-wide,shawl-light}.jpg', '/assets/photos/{ashram-hall,pouring}-wide.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The first screen's own photograph (`page`), and that of each thing one can give to, by the slide's key. How each stands in the window: ease-calm-scene.css. */
export const SCENES = {
  page: photo('seva-packet-given-wide'),
  winter: photo('seva-caps-given-wide'),
  annadanam: photo('seva-serving-wide'),
  ashram: photo('ashram-hall-wide'),
  monthly: photo('pouring-wide'),
};

/** What the gift turns out to be: a shawl round two people, the one who gives and the one who is given to. */
export const GIVER = photo('seva-shawl-light');
