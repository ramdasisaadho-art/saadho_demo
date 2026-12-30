import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/{pouring,ashram-courtyard,garden-satsang}.jpg', '/assets/photos/seva/{packet-given,seva-serving}.jpg', '/assets/photos/glimpses/offering.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name, position, narrow = position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position, narrow };
}

/** What the first screen shows, by the cause that is chosen (words.js, a slide's `key`); `all` before any is. Each so that no hand and no face lies under the paint. */
export const PICTURES = {
  all: photo('pouring', '40% 34%', '52% 40%'),
  winter: photo('seva-packet-given', '50% 48%', '30% 50%'),
  annadanam: photo('seva-serving', '50% 40%', '40% 40%'),
  ashram: photo('ashram-courtyard', '50% 40%', '50% 50%'),
  monthly: photo('glimpse-offering', '50% 12%', '60% 12%'),
};

/** Whose words close the section. */
export const SPEAKER = photo('garden-satsang', '15% 30%');
