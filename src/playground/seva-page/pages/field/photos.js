import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob('/assets/photos/seva/*.jpg', { eager: true, import: 'default' });
const ABOUT = parse(list);

/**
 * A photograph of the page by its name in assets/images.yaml, as <Photo> and <BloomPhoto> take it. On the site a section's `read` hands it over
 * (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
export function photoOf(name) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, src, width, height, ...about };
}
