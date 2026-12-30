import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/seva-tree-thread.jpg', '/assets/photos/sangha/embrace.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt, position } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, position, src, width, height };
}

/** The hand that ties the thread, and those the thread has brought together. */
export const TREE = photo('seva-tree-thread');
export const EMBRACE = photo('sangha-embrace');
