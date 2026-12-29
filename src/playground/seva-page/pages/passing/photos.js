import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{moment-wa0056,moment-8432,seva-tree,beyond-cities,seva-field,hero-8507,moment-ghat-shawl,moment-settlement,seva-cloth,kit-caps,moment-8520}.{jpg,webp}',
    '/assets/photos/{garden-satsang,nav-programs,nav-teachings,ashram-courtyard,satsang-hero}.jpg',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A photograph of the page by its name in assets/images.yaml, as <Photo> takes it. How it is framed is said where it is used, for a
 * laptop and for a phone (`position` is left to the CSS). On the site a section's `read` hands it over (photoNamed, lib/images.js).
 */
export function photoOf(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, src, width, height, alt };
}
