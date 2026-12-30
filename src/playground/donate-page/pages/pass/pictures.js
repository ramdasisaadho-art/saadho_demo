import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/seva/{seva-serving,serving-hands,packet-given,seva-garden}.*', '/assets/photos/ashram-hall.jpg'],
  { eager: true, import: 'default' },
);

/** A photograph by its name in assets/images.yaml: the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/** The first screen's: hands that serve a meal; and the same hands, the pots and the leaf alone, in the same frame. */
export const SERVING = photo('seva-serving');
export const HANDS = photo('seva-serving-hands');

/**
 * The photograph of each thing one can give to, by the slide's key. How it is framed (object-position): on a wide window, whose words stand at the right; on a
 * phone, over the words; and in the small one beside its name, with how much closer that is. `closer`: so much on a wide window too, so that nobody stands
 * behind the words;  `high`: how high it is on a phone, where hands would otherwise be under them.
 * The meal is the first screen's own photograph: chosen, it stays.
 */
export const PICTURES = {
  winter: { photo: photo('seva-packet-given'), wide: '0% 14%', tall: '28% 0%', high: 0.84, small: '34% 52%', near: 1.5 },
  annadanam: { photo: SERVING, small: '14% 84%', near: 2.3 },
  ashram: { photo: photo('ashram-hall'), wide: '34% 50%', tall: '66% 50%', small: '64% 62%', near: 1.5 },
  monthly: { photo: photo('seva-garden'), wide: '0% 34%', closer: 1.37, tall: '30% 20%', small: '34% 24%', near: 2.2 },
};
