import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/ashram-courtyard.jpg', '/assets/photos/seva/{winter-packet,kit-caps,seva-serving}.jpg', '/assets/photos/sangha/{tilak,eyes-closed-light}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { alt, src, width, height };
}

/**
 * The front of the leaf: the page's own photograph (`page`), and that of each thing one can give to, by the slide's key.
 *   tall, wide  its framing (object-position) in an upright leaf, on a laptop, and in one that lies, on a phone
 */
export const GIFTS = {
  page: { photo: photo('winter-packet'), tall: '19% 50%', wide: '14% 24%' },
  winter: { photo: photo('seva-kit-caps'), tall: '50% 30%', wide: '50% 24%' },
  annadanam: { photo: photo('seva-serving'), tall: '42% 50%', wide: '34% 56%' },
  ashram: { photo: photo('ashram-courtyard'), tall: '54% 50%', wide: '46% 62%' },
  monthly: { photo: photo('sangha-tilak'), tall: '50% 38%', wide: '50% 22%' },
};

/** Its other side: the one who gives. */
export const GIVER = { photo: photo('sangha-eyes-closed-light'), tall: '72% 50%', wide: '60% 38%' };
