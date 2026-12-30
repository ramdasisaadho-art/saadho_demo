import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import a from './edges/a.webp?url';
import b from './edges/b.webp?url';
import c from './edges/c.webp?url';
import d from './edges/d.webp?url';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/ashram-courtyard.jpg', '/assets/photos/glimpses/offering.jpg', '/assets/photos/sangha/{food-seva,eyes-closed}.jpg', '/assets/photos/seva/hero-winter-drive-1.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photographs, by the cause's key, each { photo, cut, edge }.
 *   cut   [across, down, breadth]: the middle of what is seen of it, and how broad that is, in parts of the photograph (down: of its height; the others: of its width)
 *   edge  the brush's edge it has (edges/)
 */
export const PICTURES = {
  winter: { photo: photo('seva-winter-drive'), cut: [0.545, 0.325, 0.81], edge: a },
  annadanam: { photo: photo('food-seva'), cut: [0.48, 0.45, 0.92], edge: c },
  ashram: { photo: photo('ashram-courtyard'), cut: [0.47, 0.54, 0.78], edge: b },
  monthly: { photo: photo('glimpse-offering'), cut: [0.52, 0.36, 0.96], edge: d },
};

/** The one who gives. */
export const GIVER = { photo: photo('sangha-eyes-closed'), cut: [0.45, 0.45, 0.66], edge: c };
