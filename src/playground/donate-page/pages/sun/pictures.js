import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/seva/{seva-circle,seva-shawl-round}.jpg', '/assets/photos/sangha/food-seva.jpg', '/assets/photos/{ashram-hall,pouring}.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { alt, src, width, height };
}

/**
 * What is seen in the sun: first the circle round the fire, which belongs to no one thing one can give to, then the photograph of the one that is
 * chosen, by its slide's key.
 *   heart  what lies in the middle of the sun, in parts of the photograph, across then down
 *   holds  how much of the photograph's shorter side the sun is wide
 */
export const PICTURES = {
  all: { ...photo('seva-circle'), heart: [0.54, 0.47], holds: 0.92 },
  winter: { ...photo('seva-shawl-round'), heart: [0.5, 0.5], holds: 1 },
  annadanam: { ...photo('food-seva'), heart: [0.47, 0.5], holds: 0.94 },
  ashram: { ...photo('ashram-hall'), heart: [0.59, 0.54], holds: 0.88 },
  monthly: { ...photo('pouring'), heart: [0.55, 0.5], holds: 1 },
};
