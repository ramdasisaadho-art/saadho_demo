import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{hero-8507,kit-caps,seva-tree,seva-garden,seva-hands,seva-cloth,beyond-cities,hero-winter-drive-1,moment-8551,seva-field,moment-8520,moment-ghat-shawl,moment-8432,moment-settlement,moment-wa0056,seva-meal-row}.{jpg,webp}',
    '/assets/photos/{flow/kirtan,glimpses/seekers}.jpg',
    '/assets/photos/{garden-satsang,ashram-courtyard,satsang-hero,books-by-lamplight,ashram-hall,nav-programs,nav-teachings,gurudev-folded-hands}.jpg',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A photograph of the page by its name in assets/images.yaml, as <Photo> takes it. `position` frames it as this page does.
 * On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
export function photoOf(name, position) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, ...(position && { position }) };
}
