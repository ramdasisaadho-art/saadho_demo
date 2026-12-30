import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/{abhishekam-kalash,ashram-courtyard}.jpg', '/assets/photos/sangha/{food-seva,eyes-closed}.jpg', '/assets/photos/seva/hero-winter-drive-1.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photographs in a round, each { photo, cut }. cut: [across, down, breadth]: where the round's middle is in the photograph, and how broad the round is,
 * all in parts of the photograph (down: of its height; the others: of its width).
 */
export const PICTURES = {
  winter: { photo: photo('seva-winter-drive'), cut: [0.46, 0.41, 0.83] },
  annadanam: { photo: photo('food-seva'), cut: [0.42, 0.46, 0.76] },
  ashram: { photo: photo('ashram-courtyard'), cut: [0.48, 0.56, 0.6] },
  monthly: { photo: photo('abhishekam-kalash'), cut: [0.38, 0.24, 0.88] },
};

/** The one who gives. */
export const GIVER = { photo: photo('sangha-eyes-closed'), cut: [0.46, 0.42, 0.46] };
