import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{winter-hand,seva-serving}.jpg', '/assets/photos/sangha/{open-arms,eyes-closed}.jpg', '/assets/photos/abhishekam.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml, as <Photo> takes it. (On the site a section's `read` hands it over, in several widths: photoNamed.) */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * …and where it is parted. All in parts of the photograph, 0 to 1:
 * cut:     where the line runs, across;  middle: what stands at half the height
 * across:  the most that is seen on either side of the line;  down: the most that is seen of its height
 */
function pair(name, cut, middle, across, down) {
  const about = photo(name);
  return { ...about, place: { '--cut': cut, '--middle': middle, '--across': across, '--down': down, '--ratio': Number((about.height / about.width).toFixed(4)) } };
}

/** The photograph of each cause, by its slide's key: on one side the one who gives, on the other the one who receives. */
export const PAIRS = {
  // The hand with the woollens | the girl who looks up
  winter: pair('seva-winter-hand', 0.5714, 0.46, 0.4, 0.88),
  // The hand that serves | the full pots
  annadanam: pair('seva-serving', 0.475, 0.55, 0.258, 0.62),
  // The folded hands | the arm that welcomes: it is whole once the halves have met
  ashram: pair('sangha-open-arms', 0.36, 0.54, 0.335, 0.78),
  // Gurudev at the abhishekam | the kalash, which never stops dripping
  monthly: pair('abhishekam', 0.487, 0.47, 0.36, 0.92),
};

/** The one who gives, turned inward: beside the four gifts. */
export const GIVER = photo('sangha-eyes-closed');
