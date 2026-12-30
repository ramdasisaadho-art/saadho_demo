import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

/*
  WHICH PHOTOGRAPH STANDS WHERE: none twice. By their names in assets/images.yaml; what is cut out of them is in cuts.js.

    First screen                   receiving
    What one can give to           seva-moment-settlement, seva-meal, sangha-elder-greeting, sangha-open-arms. The same come along to the giving
    What Dāna does                 sangha-eyes-closed
    Two streams                    garden-satsang, seva-tree
    Winter Seva                    seva-night-walk, and the two cards seva-kit-caps, seva-moment-8509
    Nitya Dāna                     pouring, and the painting seva-river
    The five fires                 flow-kirtan, gurudev-mustard-shawl, flow-awakening, seva-field, seva-winter-drive
    The prayer                     folded-hands-close
*/
const ABOUT = parse(told);
const FILES = import.meta.glob([
  '/assets/photos/{garden-satsang,folded-hands-close,gurudev-mustard-shawl,pouring}.jpg',
  '/assets/photos/seva/{seva-meal,moment-settlement,seva-tree,seva-field,hero-winter-drive-1,kit-caps,moment-8509}.{jpg,webp}',
  '/assets/photos/sangha/{elder-greeting,open-arms,eyes-closed}.jpg',
  '/assets/photos/flow/{kirtan,awakening}.jpg',
  '/assets/paintings/seva-river.webp',
], { eager: true, import: 'default' });

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it; `position` frames it as this page does. On the site a section's `read` hands it
 * over (photoNamed, lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
function photo(name, position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position };
}

/** What a photograph shows, for people who can't see it, where the page has it in pieces. */
export const altOf = (name) => ABOUT[name].alt;

export const HER_WORDS = altOf('sangha-eyes-closed');
export const STREAMS = [photo('garden-satsang'), photo('seva-tree', '52% 50%')];
export const CARDS = [photo('seva-kit-caps', '50% 30%'), photo('seva-moment-8509', '50% 30%')];
export const POURED = altOf('pouring');
export const RIVER = FILES['/assets/paintings/seva-river.webp'];
export const PRAYED = photo('folded-hands-close');

/** The five fires, by their emblem. */
export const FIRES_LIT = {
  isht: photo('flow-kirtan'),
  guru: photo('gurudev-mustard-shawl'),
  sadhana: photo('flow-awakening'),
  sangha: photo('seva-field'),
  seva: photo('seva-winter-drive'),
};

/** The whole photographs of those who stand for a cause (cuts.js, GROUPS), by its key. */
export const WORLDS = {
  winter: photo('seva-moment-settlement'),
  annadanam: photo('seva-meal'),
  ashram: photo('sangha-elder-greeting'),
  general: photo('sangha-open-arms'),
};
