import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

/*
  WHICH PHOTOGRAPH STANDS WHERE: none twice. By their names in assets/images.yaml; what is cut out of them is in cuts.js.

    First screen                   receiving
    What one can give to           seva-moment-settlement, seva-meal, sangha-elder-greeting, sangha-open-arms. The same come along to the giving
*/
const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{seva-meal,moment-settlement}.{jpg,webp}', '/assets/photos/sangha/{elder-greeting,open-arms}.jpg'], { eager: true, import: 'default' });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it; `position` frames it as this page does. On the site a section's `read` hands it
 * over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
function photo(name, position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position };
}

/** The whole photographs of those who stand for a cause (cuts.js, GROUPS), by its key. */
export const WORLDS = {
  winter: photo('seva-moment-settlement'),
  annadanam: photo('seva-meal'),
  ashram: photo('sangha-elder-greeting'),
  general: photo('sangha-open-arms'),
};
