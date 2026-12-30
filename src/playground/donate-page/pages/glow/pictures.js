import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/*.jpg', '/assets/photos/seva/*.jpg', '/assets/paintings/night-flow-daybreak-wide.webp'],
  { eager: true, import: 'default' },
);

/**
 * A picture by its name in assets/images.yaml, with the place of its light: where in the picture it burns, as shares of its width and height. The
 * dark opens from there (GlowLight). On the site a section's `read` hands the picture over (lib/images.js), in several widths; the playground draws
 * in the browser, and has the one file.
 */
function lit(name, x, y) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, light: { x, y } };
}

export const PICTURES = {
  opening: lit('pouring', 0.71, 0.6),
  winter: lit('seva-blanket', 0.6, 0.56),
  annadanam: lit('seva-serving', 0.4, 0.6),
  within: lit('sadhana-still', 0.43, 0.7),
  teachings: lit('nav-teachings', 0.665, 0.47),
  ashram: lit('ashram-courtyard', 0.46, 0.57),
  fires: lit('seva-circle', 0.58, 0.45),
  monthly: lit('seva-walk-by-night', 0.95, 0.16),
  dawn: lit('night-flow-daybreak-wide', 0.65, 0.47),
};
