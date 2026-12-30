import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{winter-packet,hero-winter-drive-1,seva-serving,sadhana-still,seva-walk-by-night,moment-wa0056,seva-meal}.jpg',
    '/assets/photos/seva/beyond-cities.webp',
    '/assets/photos/sangha/{open-arms,embrace}.jpg',
    '/assets/photos/glimpses/offering.jpg',
    '/assets/photos/{ashram-hall,ashram-courtyard,garden-satsang,gurudev-folded-hands}.jpg',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/** A photograph by its name in assets/images.yaml, as <Photo> takes it, without a crop: each part says its own. The playground draws in the browser and has the one file. */
export function photoOf(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}
