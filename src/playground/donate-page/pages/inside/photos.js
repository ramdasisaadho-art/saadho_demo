import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

/*
  WHICH PHOTOGRAPH STANDS WHERE: none twice. By their names in assets/images.yaml.
*/
const ABOUT = parse(told);
const FILES = import.meta.glob(
  [
    '/assets/photos/{ashram-hall,books-by-lamplight,satsang-hero,pouring,garden-satsang,inner-preparation,abhishekam-kalash}.jpg',
    '/assets/photos/sangha/{embrace,open-arms,elder-greeting}.jpg',
    '/assets/photos/flow/{yajna,kirtan,awakening}.jpg',
    '/assets/photos/glimpses/seekers.jpg',
    '/assets/photos/seva/{moment-blanket,seva-circle,moment-settlement,seva-serving,seva-meal,moment-8432,moment-wa0056,kit-caps,moment-8509,seva-field,seva-tree}.{jpg,webp}',
  ],
  { eager: true, import: 'default' },
);

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it; `position` frames it as this page does. On the site a section's `read` hands it
 * over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
export function photo(name, position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position };
}
