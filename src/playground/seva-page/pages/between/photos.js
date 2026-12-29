import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{moment-8551,kit-caps,moment-settlement,hero-winter-drive-1,beyond-cities,seva-field,hero-8507,moment-ghat-shawl}.{jpg,webp}',
    '/assets/photos/seva/{moment-wa0056,seva-tree,seva-cloth,moment-8432,moment-8520}.{jpg,webp}',
    '/assets/photos/{gurudev-folded-hands,nav-programs,ashram-hall,ashram-courtyard,satsang-hero,books-by-lamplight}.jpg',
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
  return { name, src, width, height, ...about, ...(position && { position }) };
}
