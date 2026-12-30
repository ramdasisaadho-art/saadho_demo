import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/seva/*.jpg', '/assets/photos/sangha/*.jpg'], { eager: true, import: 'default' });

/** A picture by its name in assets/images.yaml. On the site a section's `read` hands it over (lib/images.js), in several widths; the playground has the one file. */
function named(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** All of them were taken by daylight, most of them against the sun */
export const PICTURES = {
  opening: named('inner-preparation'),
  winter: named('seva-moment-8509'),
  annadanam: named('seva-serving'),
  within: named('sangha-open-arms'),
  teachings: named('satsang-hero'),
  ashram: named('ashram-hall'),
  fires: named('seva-circle'),
  monthly: named('seva-moment-8551'),
  thanks: named('garden-satsang'),
};
