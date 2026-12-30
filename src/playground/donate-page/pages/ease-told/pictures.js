import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{shawl-light,moment-8432,seva-serving,seva-embrace}.jpg', '/assets/photos/{ashram-hall,pouring}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The first screen's own photograph (`page`), and that of each thing one can give to, by the slide's key. How each stands in the window: scene.css. */
export const SCENES = {
  page: photo('seva-shawl-light'),
  winter: photo('seva-moment-8432'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('pouring'),
};

/** What the wool given above turns out to be: people in one embrace, their arms and hands round one another. */
export const EMBRACE = photo('seva-embrace');
