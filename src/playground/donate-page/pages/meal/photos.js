import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/{satsang-hero,ashram-courtyard}.jpg', '/assets/photos/sangha/*.jpg', '/assets/photos/flow/{celebration,kirtan}.jpg', '/assets/photos/seva/{moment-8432,kit-caps,moment-settlement,seva-tree,seva-cloth,seva-meal}.{jpg,webp}'], { eager: true, import: 'default' });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it; `position` frames it as this page does. On the site a section's `read` hands it
 * over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
function photo(name, position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position };
}

/** What Dāna does in the one who gives, in the words' order: a face for each. */
export const POWER = [photo('sangha-eyes-closed'), photo('sangha-greeting'), photo('sangha-tilak'), photo('sangha-embrace')];
