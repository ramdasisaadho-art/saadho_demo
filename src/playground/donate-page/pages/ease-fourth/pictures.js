import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{beyond-cities.webp,seva-serving.jpg,seva-walk-by-night.jpg}', '/assets/photos/{ashram-hall,offering-hand}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The photograph of each thing one can give to, by the slide's key: whole photographs, as they were taken. How each stands in the window: ease-fourth-scene.css. */
export const SCENES = {
  winter: photo('seva-beyond-cities'),
  annadanam: photo('seva-serving'),
  ashram: photo('ashram-hall'),
  monthly: photo('offering-hand'),
};

/** Those who give, on their way: the picture that stays in the section after. */
export const GIVERS = photo('seva-walk-by-night');
