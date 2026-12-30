import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/seva/{winter-hand,seva-serving}.jpg', '/assets/photos/sangha/tilak.jpg', '/assets/photos/abhishekam.jpg'], { eager: true, import: 'default' });

/**
 * One photograph, and where it is parted. All in parts of the photograph, 0 to 1:
 * cut:     where the line runs, across;  middle: what stands at half the height
 * across:  the most that is seen on either side of the line;  down: the most that is seen of its height
 */
function pair(name, cut, middle, across, down) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, place: { '--cut': cut, '--middle': middle, '--across': across, '--down': down, '--ratio': Number((height / width).toFixed(4)) } };
}

/** The photograph of each cause, by its slide's key: on one side the one who gives, on the other the one who receives. */
export const PAIRS = {
  // The hand with the woollens | the girl who looks up
  winter: pair('seva-winter-hand', 0.5714, 0.443, 0.39, 0.86),
  // The leaf plate | the hand that serves
  annadanam: pair('seva-serving', 0.329, 0.54, 0.226, 0.6),
  // The bowed head | the hand with the tilak
  ashram: pair('sangha-tilak', 0.522, 0.415, 0.478, 0.42),
  // Gurudev at the abhishekam | the kalash, which never stops dripping
  monthly: pair('abhishekam', 0.487, 0.47, 0.36, 0.92),
};
