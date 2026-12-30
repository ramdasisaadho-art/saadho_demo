import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import { edge } from './edge.js';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/ashram-hall.jpg', '/assets/photos/sangha/{fire-circle,eyes-closed}.jpg', '/assets/photos/seva/{hero-winter-drive-1,seva-serving}.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

// A photograph's width by its height in the lines (--names-shape), which its edge is drawn for
const SHAPE = 2.1;

/**
 * How a photograph is seen in its frame, by the cause's key.
 *   position      what the frame holds of it when it is open, and `wide` how much closer it is then
 *   subject       the one clear thing in it, [across, down] in shares of the frame: small, it comes closer to that, `small` times
 *   after         after how many words of the cause's name it stands
 */
export const PICTURES = {
  winter: { photo: photo('seva-winter-drive'), position: '50% 30%', wide: 1, subject: '22% 20%', small: 1.64, after: 1, edge: edge(3, SHAPE) },
  annadanam: { photo: photo('seva-serving'), position: '50% 52%', wide: 1.27, subject: '46% 64%', small: 1.75, after: 1, edge: edge(8, SHAPE) },
  ashram: { photo: photo('ashram-hall'), position: '50% 46%', wide: 1.3, subject: '64% 48%', small: 1.75, after: 1, edge: edge(14, SHAPE) },
  monthly: { photo: photo('fire-circle'), position: '50% 40%', wide: 1, subject: '40% 60%', small: 1.9, after: 2, edge: edge(21, SHAPE) },
};

/** The one who gives, in the section: what the four become. It stands after the first word of the title. */
export const GIVER = { photo: photo('sangha-eyes-closed'), position: '40% 38%', wide: 1.05, subject: '52% 34%', small: 2.2, after: 1, edge: edge(30, 1.6) };

/** A name parted where its photograph stands: [what is before it, what is after it]. */
export function parted(name, { after }) {
  const words = name.split(' ');
  return [words.slice(0, after).join(' '), words.slice(after).join(' ')];
}
