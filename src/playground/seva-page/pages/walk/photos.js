import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{beyond-cities,moment-8551,moment-wa0056,seva-meal,seva-ghat-close}.{jpg,webp}',
    '/assets/photos/{nav-teachings,ashram-courtyard,gurudev-folded-hands}.jpg',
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
