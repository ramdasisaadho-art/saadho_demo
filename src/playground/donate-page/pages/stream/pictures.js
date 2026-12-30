import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/{pouring,ashram-hall}.jpg', '/assets/photos/glimpses/offering.jpg', '/assets/photos/sangha/eyes-closed.jpg', '/assets/photos/seva/{moment-8520,hero-winter-drive-1,seva-serving,seva-field}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The one who gives. */
export const GIVER = photo('sangha-eyes-closed');

/**
 * What fills the first screen: `given` while nothing is chosen, then each thing one can give to, by its slide's key.
 *   photo, upright   the photograph, and another one for a tall window where the first has nothing to fill it with
 *   wide    how it stands in a wide window: `at`, what is seen of it (object-position); `near`, how much closer than filling the window, `from` where
 *   tall    …and in a tall one, where its subject has to be over the words: `at`, and where it begins and how high it is (`top`, `high`), in parts of the window
 *   pours   in either: where across the photograph what is given falls. There the stream begins
 *   small   what is seen of it in the small picture beside its name; smallTall, of the other one
 */
export const PICTURES = {
  given: { photo: photo('pouring'), upright: photo('glimpse-offering'), wide: { at: '0% 30%', pours: 0.715 }, tall: { at: '62% 0%', top: 0, high: 1.3, pours: 0.63 } },
  winter: { photo: photo('seva-moment-8520'), upright: photo('seva-winter-drive'), wide: { at: '0% 20%', near: 1.1, from: '62% 10%' }, tall: { at: '33% 0%', top: -0.235, high: 1.25 }, small: '44% 40%', smallTall: '46% 32%' },
  annadanam: { photo: photo('seva-serving'), wide: { at: '0% 30%' }, tall: { at: '50% 0%' }, small: '46% 70%' },
  ashram: { photo: photo('ashram-hall'), wide: { at: '30% 40%' }, tall: { at: '62% 0%' }, small: '62% 60%' },
  monthly: { photo: photo('seva-field'), wide: { at: '0% 30%' }, tall: { at: '41% 0%', top: -0.16, high: 1.24 }, small: '56% 44%' },
};
