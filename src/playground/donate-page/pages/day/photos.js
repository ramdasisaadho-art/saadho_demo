import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  ['/assets/photos/seva/{seva-serving,seva-meal-row,moment-wa0056,seva-circle}.jpg', '/assets/photos/{garden-satsang,ashram-courtyard}.jpg'],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/** A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site photoNamed (lib/images.js) makes several widths of it; the playground has the one file. */
export function photoOf(name, framed) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, ...framed };
}
