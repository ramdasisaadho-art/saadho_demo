import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

/*
  WHICH PHOTOGRAPH STANDS WHERE: none twice, not even as another cut. By their names in assets/images.yaml.

    First screen, and the giving   food-seva, folded-hands-close, sangha-fire-circle, seva-winter-packet (warm/pictures.js)
    What Dāna does                 POWER
    Two streams                    STREAMS
    Winter Seva                    WINTER
    Nitya Dāna                     no photograph: the page's one painting, WATER
    Glimpses of the sangha         GLIMPSES
    The prayer                     receiving (warm/pictures.js)

  The picture at the thank-you is the first screen's, completed.
*/
const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/{satsang-hero,ashram-courtyard}.jpg', '/assets/photos/sangha/*.jpg', '/assets/photos/flow/{celebration,kirtan}.jpg', '/assets/photos/seva/{kit-caps,moment-settlement,seva-tree,seva-cloth,seva-meal}.{jpg,webp}'], { eager: true, import: 'default' });
const PAINTINGS = import.meta.glob('/assets/paintings/seva-{river,sea}.webp', { eager: true, import: 'default' });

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

/** The two streams, in the words' order. */
export const STREAMS = [photo('satsang-hero', '33% 50%'), photo('ashram-courtyard', '46% 50%')];

/** Winter Seva: the large one, by night along the river, and the two cards, caps and socks (a bag full of them). */
export const WINTER = {
  large: photo('seva-night-walk', '50% var(--down, 100%)'),
  cards: [photo('seva-kit-caps', '50% 0%'), photo('seva-moment-settlement', '41% 50%')],
};

/** The painted water: tall for a phone, wide for a laptop. */
export const WATER = { tall: PAINTINGS['/assets/paintings/seva-river.webp'], wide: PAINTINGS['/assets/paintings/seva-sea.webp'] };

/** What one looks through, by columns: a tall one alone, or two over one another. `wide`: a column's width, to the height of the row. */
export const GLIMPSES = [
  { wide: 0.66, photos: [photo('sangha-elder-greeting', '50% 30%')] },
  { wide: 0.76, photos: [photo('seva-cloth', '58% 40%'), photo('flow-celebration', '50% 60%')] },
  // (up to the face that would be cut at its right)
  { wide: 0.57, photos: [photo('seva-meal', '0% 50%')] },
  { wide: 0.76, photos: [photo('seva-tree', '46% 40%'), photo('flow-kirtan', '50% 12%')] },
];
