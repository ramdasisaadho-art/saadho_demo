import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob('/assets/photos/seva/*.jpg', { eager: true, import: 'default' });
const ABOUT = parse(list);

/** A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over, in several widths (photoNamed, lib/images.js). */
export function photoOf(name) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { src, width, height, ...about };
}
