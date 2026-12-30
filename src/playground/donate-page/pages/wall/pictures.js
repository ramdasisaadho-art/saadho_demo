import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob('/assets/photos/gurudev-wall*.webp', { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { alt, src, width, height };
}

/** The one photograph, its wall carried on to the right; and upright, for a phone, where the wall goes on under him. */
export const WIDE = photo('gurudev-wall');
export const TALL = photo('gurudev-wall-tall');
