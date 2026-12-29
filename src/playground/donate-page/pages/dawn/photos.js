import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{seva-shawl-round,seva-walkers,seva-meal,seva-tree,seva-field,seva-cloth}.jpg',
    '/assets/photos/{ashram-hall,ashram-courtyard,garden-satsang,gurudev-folded-hands,satsang-hero}.jpg',
    '/assets/photos/glimpses/{offering,garlanded,seekers}.jpg',
    '/assets/photos/flow/{awakening,kirtan}.jpg',
    '/assets/paintings/dawn-clouds.webp',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A picture of the page by its name in assets/images.yaml, as <Photo> takes it. `position` frames it for the round it is seen in.
 * On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 * closer: { by, at }: seen this much closer, about that point, where the whole of it would have the circle cut a face
 */
export function photoOf(name, position, closer) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, src, width, height, alt, position, closer };
}
