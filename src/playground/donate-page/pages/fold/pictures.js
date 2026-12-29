import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const IMAGES = parse(told);
const FILES = import.meta.glob(['/assets/photos/*', '/assets/photos/seva/*', '/assets/photos/flow/*', '/assets/photos/glimpses/*'], { query: '?url', import: 'default', eager: true });

/** A photograph by its name in assets/images.yaml, as photoNamed (lib/images.js) gives it on the site: { src, alt, position }. There the page's
    `read` hands them over, in several widths; the playground has no such step, and takes the file itself. */
export function photoOf(name) {
  const { file, ...about } = IMAGES[name];
  return { src: FILES[`/assets/${file}`], ...about };
}
